"""Procedural oil-painting renderer: builds a reference composition, then repaints it
with layered, bristle-textured brush strokes (Hertzmann-style) plus impasto lighting
and canvas weave. All output is original."""
import numpy as np, random, math
from PIL import Image, ImageDraw, ImageFilter

def to_img(a): return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
def to_arr(im): return np.asarray(im).astype(np.float32) / 255

class Ctx:
    def __init__(s, W, H, seed):
        s.W, s.H, s.seed = W, H, seed
        s.a = W / H
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        s.x = x / W; s.y = y / H
        s.X = s.x * s.a; s.Y = s.y
        s.k = 0
    def noise(s, cx, cy=None):
        """value noise with cx cells across, cy cells down"""
        s.k += 1
        rng = np.random.default_rng(s.seed * 1009 + s.k)
        if cy is None: cy = cx / s.a
        gw, gh = max(2, int(cx)) + 1, max(2, int(cy)) + 1
        g = rng.random((gh, gw)).astype(np.float32)
        im = Image.fromarray(g, mode='F').resize((s.W, s.H), Image.BICUBIC)
        return np.clip(np.asarray(im), 0, 1)
    def fbm(s, cx, cy=None, oct=4):
        if cy is None: cy = cx / s.a
        acc = 0; amp = 1; tot = 0
        for i in range(oct):
            acc = acc + amp * s.noise(cx * 2 ** i, cy * 2 ** i); tot += amp; amp *= 0.5
        return acc / tot
    def full(s, c): 
        a = np.empty((s.H, s.W, 3), np.float32); a[:] = c; return a

def blend(ref, color, m):
    m = m[..., None]
    c = np.asarray(color, np.float32)
    if c.ndim == 1: ref[:] = ref * (1 - m) + c * m
    else: ref[:] = ref * (1 - m) + c * m

def poly_mask(ctx, pts, blur=1.5):
    im = Image.new('L', (ctx.W, ctx.H), 0)
    ImageDraw.Draw(im).polygon([(p[0] * ctx.W, p[1] * ctx.H) for p in pts], fill=255)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur * ctx.H / 1000))
    return to_arr(im)

def line_mask(ctx, pts, width, blur=1.5):
    im = Image.new('L', (ctx.W, ctx.H), 0)
    ImageDraw.Draw(im).line([(p[0] * ctx.W, p[1] * ctx.H) for p in pts], fill=255, width=max(1, int(width * ctx.H)), joint='curve')
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur * ctx.H / 1000))
    return to_arr(im)

def ellipse(ctx, ref, cx, cy, rx, ry, color, ang=0.0, soft=0.004, alpha=1.0):
    """cx,cy normalized (width/height); rx, ry in height units. Paints into ref locally."""
    R = max(rx, ry) + soft * 2
    x0 = int(max(0, (cx * ctx.a - R) * ctx.H)); x1 = int(min(ctx.W, (cx * ctx.a + R) * ctx.H) + 1)
    y0 = int(max(0, (cy - R) * ctx.H)); y1 = int(min(ctx.H, (cy + R) * ctx.H) + 1)
    if x1 <= x0 or y1 <= y0: return
    X = ctx.X[y0:y1, x0:x1] - cx * ctx.a; Y = ctx.Y[y0:y1, x0:x1] - cy
    ca, sa = math.cos(ang), math.sin(ang)
    xr = X * ca + Y * sa; yr = -X * sa + Y * ca
    d = np.sqrt((xr / rx) ** 2 + (yr / ry) ** 2)
    m = np.clip((1 - d) * min(rx, ry) / soft, 0, 1) * alpha
    sub = ref[y0:y1, x0:x1]
    c = np.asarray(color, np.float32)
    sub[:] = sub * (1 - m[..., None]) + c * m[..., None]
    return (y0, y1, x0, x1, m)

def warp(ctx, arr, amp, cells):
    dx = (ctx.fbm(cells) - 0.5) * 2 * amp * ctx.H
    dy = (ctx.fbm(cells) - 0.5) * 2 * amp * ctx.H
    yi = np.clip((np.arange(ctx.H)[:, None] + dy).astype(int), 0, ctx.H - 1)
    xi = np.clip((np.arange(ctx.W)[None, :] + dx).astype(int), 0, ctx.W - 1)
    return arr[yi, xi]

def smooth(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def lerp(c0, c1, t):
    c0 = np.asarray(c0, np.float32); c1 = np.asarray(c1, np.float32)
    return c0 + (c1 - c0) * t[..., None]

# ------------------------------------------------------------------ renderer
def paint(ref, seed, ground=(0.55, 0.45, 0.35), radii=(56, 32, 18, 10, 6), flow=None,
          maxlen=9, minlen=2, T=0.055, bdiv=1.7, jit=0.04, knife=False, impasto=1.0,
          curv=0.75, weave=1.0, first_cover=True):
    H, W, _ = ref.shape
    sc = max(W, H) / 1800
    rng = random.Random(seed)
    canvas = Image.new('RGB', (W, H), tuple(int(c * 255) for c in ground))
    hmap = Image.new('L', (W, H), 70)
    dc = ImageDraw.Draw(canvas); dh = ImageDraw.Draw(hmap)
    refim = to_img(ref)
    for li, r0 in enumerate(radii):
        r = max(2.0, r0 * sc)
        B = to_arr(refim.filter(ImageFilter.GaussianBlur(r * 0.5)))
        Lb = to_arr(refim.convert('L').filter(ImageFilter.GaussianBlur(r * 1.2)))
        gy, gx = np.gradient(Lb)
        gm = np.hypot(gx, gy) + 1e-9
        gref = np.percentile(gm, 70) + 1e-6
        cur = to_arr(canvas)
        D = np.sqrt(((cur - B) ** 2).sum(-1))
        step = max(2, int(r * 0.8))
        pts = []
        for y0 in range(0, H, step):
            for x0 in range(0, W, step):
                cell = D[y0:y0 + step, x0:x0 + step]
                if (li == 0 and first_cover) or cell.mean() > T:
                    iy, ix = np.unravel_index(cell.argmax(), cell.shape)
                    pts.append((x0 + ix + rng.uniform(-step * .3, step * .3), y0 + iy + rng.uniform(-step * .3, step * .3)))
        rng.shuffle(pts)
        for (x, y) in pts:
            ix = int(min(W - 1, max(0, x))); iy = int(min(H - 1, max(0, y)))
            c = B[iy, ix].copy()
            path = [(x, y)]; px, py = x, y; ldx = ldy = 0.0
            for i in range(maxlen):
                ix = int(min(W - 1, max(0, px))); iy = int(min(H - 1, max(0, py)))
                if i >= minlen:
                    if np.abs(B[iy, ix] - c).sum() > np.abs(cur[iy, ix] - c).sum() + 0.02: break
                    if np.abs(B[iy, ix] - c).sum() > 0.35: break
                m = gm[iy, ix]
                dx, dy = -gy[iy, ix] / m, gx[iy, ix] / m
                w = min(1.0, m / gref)
                if flow is not None:
                    fx, fy = flow[0][iy, ix], flow[1][iy, ix]
                    if dx * fx + dy * fy < 0: dx, dy = -dx, -dy
                    dx, dy = w * dx + (1 - w) * fx, w * dy + (1 - w) * fy
                if dx * ldx + dy * ldy < 0: dx, dy = -dx, -dy
                if i > 0: dx, dy = curv * dx + (1 - curv) * ldx, curv * dy + (1 - curv) * ldy
                n = math.hypot(dx, dy) + 1e-9; dx /= n; dy /= n
                px += dx * r * 0.9; py += dy * r * 0.9
                path.append((px, py)); ldx, ldy = dx, dy
            if len(path) < 2:
                path.append((x + r * 0.6, y))
            # per-stroke tonal shift
            c = np.clip(c * (1 + rng.gauss(0, jit * 0.6)) + np.array([rng.gauss(0, jit * .55) for _ in range(3)]), 0, 1)
            P = np.array(path, np.float32)
            T_ = np.gradient(P, axis=0); T_ /= (np.linalg.norm(T_, axis=1, keepdims=True) + 1e-9)
            N = np.stack([-T_[:, 1], T_[:, 0]], 1)
            k = int(max(3, min(16, r / bdiv)))
            wdt = max(1, int(round(2 * r / k * 1.45)))
            for j in range(k):
                t = ((j + 0.5) / k - 0.5) * 2 * r * 0.95 + rng.gauss(0, r * 0.04)
                Q = P + N * t
                # ragged ends
                Q = Q.copy()
                Q[0] = Q[0] + (Q[1] - Q[0]) * rng.random() * 0.45
                Q[-1] = Q[-1] - (Q[-1] - Q[-2]) * rng.random() * 0.45
                cj = np.clip(c + np.array([rng.gauss(0, jit * 0.5)] * 3) + np.array([rng.gauss(0, jit * 0.15) for _ in range(3)]), 0, 1)
                pl = [tuple(q) for q in Q]
                dc.line(pl, fill=tuple(int(v * 255) for v in cj), width=wdt, joint='curve')
                if knife:
                    hv = 235 if j in (0, k - 1) else 150 + rng.random() * 25
                else:
                    hv = 100 + rng.random() * 140
                dh.line(pl, fill=int(hv), width=max(1, wdt - 1), joint='curve')
    img = to_arr(canvas)
    h = to_arr(hmap.filter(ImageFilter.GaussianBlur(0.9 * sc + 0.4)))
    hy, hx = np.gradient(h)
    lam = (hx + hy) * 0.7071
    shade = 1 + np.clip(lam * 0.42 * impasto / sc, -0.18, 0.18)
    spec = np.clip((lam / sc - 0.18) * 0.9 * impasto, 0, 0.12)
    img = img * shade[..., None] + spec[..., None]
    # canvas weave
    if weave:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        p = 3.2 * sc + 1.2
        wv = np.sin(xx * 2 * np.pi / p) * np.sin(yy * 2 * np.pi / p)
        thin = 1 - np.clip((h - 0.25) * 2.0, 0, 1)
        img = img * (1 + 0.035 * weave * wv * (0.4 + 0.6 * thin))[..., None]
    return np.clip(img, 0, 1)

def flow_const(ctx, fx, fy, wob=0.25):
    a = (ctx.fbm(3) - 0.5) * 2 * wob
    base = math.atan2(fy, fx)
    return (np.cos(base + a).astype(np.float32), np.sin(base + a).astype(np.float32))

def flow_swirl(ctx, cells=2.5, turns=1.2):
    a = ctx.fbm(cells) * 2 * np.pi * turns
    return (np.cos(a).astype(np.float32), np.sin(a).astype(np.float32))

def flow_mix(f1, f2, m):
    fx = f1[0] * (1 - m) + f2[0] * m; fy = f1[1] * (1 - m) + f2[1] * m
    n = np.hypot(fx, fy) + 1e-6
    return (fx / n, fy / n)
