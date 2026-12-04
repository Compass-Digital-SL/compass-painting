import numpy as np, math, random, sys, os
from PIL import Image
from painter import *

OUT = os.path.join(os.path.dirname(__file__), 'out')

# ---------- 01 Tidewater Hymn — contemporary landscape, 3:2
def tidewater(ctx):
    y, x, X = ctx.y, ctx.x, ctx.X
    hz = 0.5
    t = np.clip(y / hz, 0, 1)
    sky = lerp((0.36, 0.43, 0.55), (0.97, 0.78, 0.60), t ** 1.6)
    clouds = ctx.fbm(3, 14, 5)
    cl = smooth(0.52, 0.72, clouds) * (1 - smooth(0.3, 0.48, y))
    blend(sky, (0.98, 0.86, 0.74), cl * 0.55)
    blend(sky, (0.52, 0.48, 0.62), smooth(0.55, 0.7, ctx.fbm(4, 16, 4)) * (1 - smooth(0.15, 0.35, y)) * 0.5)
    sun = np.exp(-(((X - 0.68 * ctx.a) ** 2) / 0.02 + ((y - 0.47) ** 2) / 0.006))
    blend(sky, (1.0, 0.86, 0.62), np.clip(sun, 0, 1) * 0.8)
    ref = sky.copy()
    # hills
    hills = hz - 0.035 - 0.045 * ctx.fbm(5, 1, 3)
    m = smooth(-0.004, 0.004, y - hills) * (y < hz + 0.01)
    blend(ref, (0.47, 0.44, 0.56), m * 0.85)
    # water: mirrored sky
    yi = np.clip(((2 * hz - y) * ctx.H).astype(int), 0, ctx.H - 1)
    mir = sky[yi, np.arange(ctx.W)[None, :]] * 0.86
    rip = ctx.fbm(2, 60, 3)
    mir = mir * (0.9 + 0.2 * rip[..., None])
    wm = smooth(hz - 0.003, hz + 0.004, y)
    blend(ref, mir, wm)
    # marsh banks
    bank = ctx.fbm(3, 18, 4) + (y - 0.62) * 1.3
    bm = smooth(0.62, 0.66, bank) * wm
    land = lerp((0.36, 0.38, 0.22), (0.66, 0.54, 0.30), ctx.fbm(6, 30, 3))
    blend(ref, land, bm)
    # foreground grasses
    g = ctx.fbm(60, 10, 3)
    gm = smooth(0.82, 0.9, y + 0.07 * (ctx.fbm(9, 2, 3) - 0.5) + 0.04 * (g - 0.5))
    grass = lerp((0.36, 0.30, 0.17), (0.70, 0.58, 0.33), smooth(0.35, 0.75, g))
    blend(ref, grass, gm)
    fl = flow_mix(flow_const(ctx, 1, 0, 0.15), flow_const(ctx, 0, 1, 0.3), gm)
    return ref, dict(ground=(0.62, 0.48, 0.38), flow=fl, radii=(60, 34, 18, 10, 6), maxlen=11, minlen=3)

# ---------- 02 Red Weather Rising — abstract expressionist
def redweather(ctx):
    ref = ctx.full((0.92, 0.88, 0.80))
    blend(ref, (0.84, 0.78, 0.68), smooth(0.5, 0.7, ctx.fbm(3)))
    d = np.sqrt((ctx.X - 0.56 * ctx.a) ** 2 * 0.7 + (ctx.y - 0.5) ** 2)
    blob = smooth(0.335, 0.32, d + (ctx.fbm(2.5) - 0.5) * 0.35)
    blob = warp(ctx, blob, 0.03, 6)
    red = lerp((0.82, 0.17, 0.10), (0.52, 0.06, 0.08), smooth(0.45, 0.75, ctx.fbm(4)))
    blend(ref, red, blob)
    blend(ref, (0.94, 0.70, 0.18), smooth(0.62, 0.70, ctx.fbm(2.2)) * (1 - blob * 0.7))
    blend(ref, (0.28, 0.36, 0.46), poly_mask(ctx, [(0.0, 0.72), (0.22, 0.62), (0.34, 1.0), (0.0, 1.0)], 6) * 0.9)
    def gesture(pts, w, a, col=(0.07, 0.06, 0.06)):
        # tapered gesture: stacked strokes of decreasing width along a curve
        P = np.array(pts, np.float32)
        tt = np.linspace(0, 1, 40)
        seg = np.interp(tt * (len(P) - 1), np.arange(len(P)), P[:, 0]), np.interp(tt * (len(P) - 1), np.arange(len(P)), P[:, 1])
        m = np.zeros((ctx.H, ctx.W), np.float32)
        for i in range(39):
            wi = w * (0.25 + 0.75 * math.sin(math.pi * (i + 0.5) / 39) ** 0.6)
            m = np.maximum(m, line_mask(ctx, [(seg[0][i], seg[1][i]), (seg[0][i + 1], seg[1][i + 1])], wi, 3))
        m = warp(ctx, m, 0.018, 7)
        m = m * (0.6 + 0.4 * smooth(0.3, 0.6, ctx.fbm(16, 3, 3)))
        blend(ref, col, m * a)
    gesture([(0.06, 0.34), (0.26, 0.20), (0.50, 0.27), (0.78, 0.12)], 0.07, 0.95)
    gesture([(0.70, 0.22), (0.64, 0.52), (0.70, 0.86)], 0.085, 0.92)
    gesture([(0.14, 0.88), (0.30, 0.76), (0.46, 0.80)], 0.045, 0.85)
    gesture([(0.30, 0.56), (0.46, 0.48), (0.54, 0.60)], 0.05, 0.9, (0.98, 0.95, 0.90))
    rngd = random.Random(7)
    for i in range(6):
        dx0 = rngd.uniform(0.3, 0.75); dy0 = 0.2 + rngd.uniform(0, 0.1)
        blend(ref, (0.09, 0.07, 0.07), line_mask(ctx, [(dx0, dy0), (dx0 + rngd.uniform(-0.004, 0.004), dy0 + rngd.uniform(0.08, 0.22))], 0.005, 1) * 0.85)
    sc = smooth(0.66, 0.74, ctx.fbm(7)) * blob
    blend(ref, (0.96, 0.92, 0.86), sc * 0.85)
    blend(ref, (0.98, 0.95, 0.88), poly_mask(ctx, [(0.74, 0.04), (0.96, 0.08), (0.92, 0.2), (0.78, 0.16)], 8) * 0.9)
    return ref, dict(ground=(0.70, 0.55, 0.42), flow=flow_swirl(ctx, 2, 1.3), radii=(80, 46, 26, 14, 7),
                     maxlen=12, jit=0.055, knife=True, impasto=1.5, curv=0.6)

# ---------- 03 Quiet Field No. 4 — minimalist
def quietfield(ctx):
    ref = ctx.full((0.88, 0.85, 0.78))
    blend(ref, (0.84, 0.81, 0.74), smooth(0.4, 0.7, ctx.fbm(3)) * 0.6)
    def soft_rect(x0, y0, x1, y1, e=0.012):
        n = (ctx.fbm(6) - 0.5) * 0.02
        return smooth(-e, e, ctx.x - x0 + n) * smooth(-e, e, x1 - ctx.x + n) * smooth(-e, e, ctx.y - y0 + n) * smooth(-e, e, y1 - ctx.y + n)
    up = soft_rect(0.09, 0.08, 0.91, 0.60)
    blend(ref, lerp((0.60, 0.65, 0.58), (0.68, 0.72, 0.64), ctx.fbm(2.5)), up)
    lo = soft_rect(0.09, 0.67, 0.91, 0.92)
    blend(ref, lerp((0.76, 0.60, 0.48), (0.82, 0.68, 0.56), ctx.fbm(2.5)), lo)
    line = smooth(0.0045, 0.0015, np.abs(ctx.y - 0.635 - (ctx.fbm(2, 1, 2) - 0.5) * 0.004)) * smooth(0.07, 0.1, ctx.x) * smooth(0.07, 0.1, 1 - ctx.x)
    line *= 1 - smooth(0.56, 0.6, ctx.noise(9, 1)) * 0.8
    blend(ref, (0.26, 0.26, 0.25), line)
    return ref, dict(ground=(0.80, 0.74, 0.64), flow=flow_const(ctx, 1, 0, 0.08), radii=(64, 36, 20, 11, 6),
                     jit=0.022, impasto=0.6, T=0.045, curv=0.85)

# ---------- 04 The Reader at Noon — figurative
def reader(ctx):
    ref = ctx.full((0.84, 0.72, 0.55))
    blend(ref, (0.44, 0.37, 0.33), smooth(0.55, 0.85, ctx.x))
    blend(ref, (0.55, 0.40, 0.28), smooth(0.715, 0.725, ctx.y))
    blend(ref, (0.98, 0.95, 0.86), poly_mask(ctx, [(0.08, 0.06), (0.40, 0.06), (0.40, 0.50), (0.08, 0.50)], 2))
    blend(ref, (0.82, 0.84, 0.80), poly_mask(ctx, [(0.235, 0.06), (0.245, 0.06), (0.245, 0.5), (0.235, 0.5)], 1) * 0.8)
    blend(ref, (0.84, 0.86, 0.80), poly_mask(ctx, [(0.08, 0.27), (0.40, 0.27), (0.40, 0.28), (0.08, 0.28)], 1) * 0.8)
    blend(ref, (0.62, 0.70, 0.66), poly_mask(ctx, [(0.1, 0.3), (0.38, 0.3), (0.38, 0.48), (0.1, 0.48)], 20) * 0.35)
    blend(ref, (0.95, 0.80, 0.56), poly_mask(ctx, [(0.08, 0.76), (0.42, 0.76), (0.62, 0.98), (0.20, 0.98)], 8) * 0.8)
    # chair
    blend(ref, (0.17, 0.29, 0.25), poly_mask(ctx, [(0.46, 0.40), (0.62, 0.34), (0.82, 0.36), (0.88, 0.48), (0.88, 0.80), (0.82, 0.86), (0.48, 0.86), (0.44, 0.62)], 3))
    blend(ref, (0.11, 0.20, 0.18), poly_mask(ctx, [(0.80, 0.40), (0.88, 0.48), (0.88, 0.80), (0.82, 0.86), (0.76, 0.84)], 6))
    blend(ref, (0.10, 0.08, 0.07), poly_mask(ctx, [(0.50, 0.86), (0.52, 0.86), (0.52, 0.93), (0.50, 0.93)], 1))
    blend(ref, (0.10, 0.08, 0.07), poly_mask(ctx, [(0.80, 0.86), (0.82, 0.86), (0.82, 0.93), (0.80, 0.93)], 1))
    # legs
    blend(ref, (0.62, 0.46, 0.28), poly_mask(ctx, [(0.50, 0.60), (0.70, 0.62), (0.66, 0.70), (0.44, 0.72), (0.40, 0.90), (0.34, 0.90), (0.38, 0.66)], 3))
    blend(ref, (0.46, 0.33, 0.20), poly_mask(ctx, [(0.52, 0.66), (0.68, 0.66), (0.50, 0.74), (0.46, 0.92), (0.41, 0.92), (0.44, 0.70)], 3))
    blend(ref, (0.16, 0.12, 0.10), poly_mask(ctx, [(0.32, 0.89), (0.40, 0.89), (0.41, 0.92), (0.31, 0.92)], 1))
    # torso
    blend(ref, (0.86, 0.87, 0.88), poly_mask(ctx, [(0.54, 0.40), (0.66, 0.38), (0.72, 0.46), (0.72, 0.64), (0.52, 0.64), (0.50, 0.50)], 3))
    blend(ref, (0.62, 0.66, 0.74), poly_mask(ctx, [(0.64, 0.40), (0.72, 0.46), (0.72, 0.64), (0.64, 0.64)], 6) * 0.8)
    # arm + book
    blend(ref, (0.80, 0.81, 0.83), poly_mask(ctx, [(0.54, 0.42), (0.50, 0.50), (0.47, 0.56), (0.51, 0.58), (0.56, 0.50)], 2))
    blend(ref, (0.96, 0.93, 0.85), poly_mask(ctx, [(0.40, 0.50), (0.52, 0.47), (0.55, 0.57), (0.43, 0.61)], 1.5))
    blend(ref, (0.55, 0.20, 0.16), poly_mask(ctx, [(0.40, 0.50), (0.42, 0.495), (0.45, 0.605), (0.43, 0.61)], 1))
    blend(ref, (0.80, 0.60, 0.46), poly_mask(ctx, [(0.46, 0.55), (0.50, 0.53), (0.52, 0.57), (0.47, 0.585)], 1.5))
    # head
    ellipse(ctx, ref, 0.60, 0.33, 0.045, 0.058, (0.80, 0.60, 0.46), soft=0.006)
    ellipse(ctx, ref, 0.618, 0.34, 0.03, 0.05, (0.56, 0.38, 0.30), soft=0.012, alpha=0.7)
    ellipse(ctx, ref, 0.605, 0.305, 0.05, 0.04, (0.18, 0.13, 0.10), soft=0.006)
    ellipse(ctx, ref, 0.64, 0.33, 0.028, 0.05, (0.16, 0.12, 0.09), soft=0.006)
    blend(ref, (0.72, 0.54, 0.42), poly_mask(ctx, [(0.585, 0.38), (0.62, 0.38), (0.625, 0.41), (0.59, 0.41)], 2))
    # light glow
    glow = np.exp(-(((ctx.x - 0.25) ** 2) / 0.05 + ((ctx.y - 0.3) ** 2) / 0.08))
    ref[:] = np.clip(ref * (1 + 0.12 * glow[..., None]), 0, 1)
    return ref, dict(ground=(0.58, 0.44, 0.32), flow=flow_const(ctx, 0, 1, 0.5), radii=(48, 28, 16, 9, 5),
                     maxlen=8, jit=0.035, T=0.05)

# ---------- 05 Understory, After Rain — nature-inspired
def understory(ctx):
    t = ctx.y
    ref = lerp((0.80, 0.86, 0.78), (0.42, 0.52, 0.40), t)
    blend(ref, (0.94, 0.95, 0.84), np.exp(-(((ctx.x - 0.62) ** 2) / 0.05 + ((ctx.y - 0.12) ** 2) / 0.05)) * 0.7)
    rng = random.Random(ctx.seed)
    for depth in range(3):
        for i in range(6 - depth * 1):
            cx = rng.uniform(0.02, 0.98); w = 0.012 + depth * 0.018 + rng.uniform(0, 0.01)
            col = [(0.62, 0.68, 0.62), (0.40, 0.44, 0.36), (0.18, 0.18, 0.14)][depth]
            lean = rng.uniform(-0.03, 0.03)
            pts = [(cx - w, -0.02), (cx + w, -0.02), (cx + w * 1.3 + lean, 1.02), (cx - w * 1.3 + lean, 1.02)]
            m = warp(ctx, poly_mask(ctx, pts, 2), 0.004, 8)
            blend(ref, col, m)
            if depth == 2:
                hl = poly_mask(ctx, [(cx - w, -0.02), (cx - w * 0.4, -0.02), (cx - w * 0.6 + lean, 1.02), (cx - w * 1.3 + lean, 1.02)], 4)
                blend(ref, (0.40, 0.38, 0.28), hl * 0.7)
        fol = smooth(0.55, 0.62, ctx.fbm(5 + depth * 2)) * (1 - smooth(0.25 + depth * 0.08, 0.5 + depth * 0.08, ctx.y))
        blend(ref, [(0.62, 0.72, 0.56), (0.36, 0.50, 0.30), (0.16, 0.28, 0.16)][depth], fol * 0.85)
    ferns = smooth(0.72, 0.8, ctx.y + ctx.fbm(14, 6, 3) * 0.12)
    blend(ref, lerp((0.14, 0.26, 0.12), (0.48, 0.62, 0.30), ctx.fbm(30, 20, 2)), ferns)
    shafts = smooth(0.62, 0.8, ctx.noise(5, 1) * 0.0 + np.sin((ctx.x * 9 - ctx.y * 3.5) * 1.0) * 0.5 + 0.5) 
    blend(ref, (0.98, 0.96, 0.84), shafts * 0.12 * (1 - ferns))
    return ref, dict(ground=(0.40, 0.42, 0.30), flow=flow_mix(flow_const(ctx, 0, 1, 0.12), flow_swirl(ctx, 4), smooth(0.6, 0.9, ctx.y)),
                     radii=(52, 30, 17, 9, 5), jit=0.04)

# ---------- 06 Carnival of Small Hours — colourful modern
def carnival(ctx):
    ref = lerp((0.12, 0.16, 0.42), (0.20, 0.12, 0.38), ctx.fbm(2))
    ellipse(ctx, ref, 0.36, 0.38, 0.27, 0.27, (0.86, 0.20, 0.48), soft=0.006)
    ellipse(ctx, ref, 0.36, 0.38, 0.16, 0.16, (0.96, 0.52, 0.66), soft=0.006)
    m = smooth(0.0, 0.004, 0.62 - ctx.y) 
    d = np.sqrt((ctx.X - 0.70) ** 2 + (ctx.y - 0.62) ** 2)
    blend(ref, (0.99, 0.80, 0.20), smooth(0.25, 0.244, d) * m)
    ar = smooth(0.006, 0.0, np.abs(np.sqrt((ctx.X - 0.62) ** 2 + (ctx.y - 1.0) ** 2) - 0.30) - 0.06)
    blend(ref, (0.08, 0.60, 0.56), ar)
    band = line_mask(ctx, [(-0.05, 0.92), (0.2, 0.78), (0.45, 0.82), (0.7, 0.66), (1.05, 0.72)], 0.07, 3)
    blend(ref, (0.97, 0.47, 0.15), band)
    blend(ref, (0.06, 0.05, 0.08), line_mask(ctx, [(0.08, 0.10), (0.30, 0.06), (0.55, 0.16), (0.78, 0.08), (0.95, 0.18)], 0.012, 2))
    rng = random.Random(4)
    for i in range(14):
        ellipse(ctx, ref, rng.uniform(0.05, 0.95), rng.uniform(0.05, 0.95), 0.018, 0.018, rng.choice([(0.98, 0.96, 0.90), (0.98, 0.70, 0.78), (0.40, 0.80, 0.76)]), soft=0.004)
    ellipse(ctx, ref, 0.84, 0.24, 0.09, 0.09, (0.30, 0.74, 0.90), soft=0.005)
    ellipse(ctx, ref, 0.84, 0.24, 0.045, 0.045, (0.12, 0.16, 0.42), soft=0.005)
    return ref, dict(ground=(0.30, 0.20, 0.36), flow=flow_swirl(ctx, 1.5, 0.8), radii=(52, 30, 16, 9, 5), jit=0.03, T=0.05)

# ---------- 07 Blue Hour, Turning — atmospheric portrait
def bluehour(ctx):
    ref = lerp((0.10, 0.13, 0.22), (0.24, 0.31, 0.43), smooth(0.0, 1.0, ctx.x * 0.7 + (1 - ctx.y) * 0.3))
    glow = np.exp(-(((ctx.x - 0.9) ** 2) / 0.08 + ((ctx.y - 0.35) ** 2) / 0.1))
    blend(ref, (0.88, 0.62, 0.42), glow * 0.55)
    prof = [(0.30, 0.20), (0.45, 0.14), (0.58, 0.18), (0.63, 0.26), (0.645, 0.31), (0.635, 0.335), (0.65, 0.35),
            (0.695, 0.405), (0.66, 0.42), (0.665, 0.44), (0.658, 0.455), (0.665, 0.47), (0.645, 0.49), (0.655, 0.515),
            (0.60, 0.54), (0.56, 0.55), (0.57, 0.60), (0.60, 0.66), (0.72, 0.74), (0.85, 0.82), (0.95, 1.02),
            (0.08, 1.02), (0.16, 0.80), (0.36, 0.64), (0.37, 0.50), (0.28, 0.38), (0.27, 0.28)]
    pm = poly_mask(ctx, prof, 2.5)
    skin = lerp((0.22, 0.25, 0.33), (0.40, 0.40, 0.46), smooth(0.35, 0.65, ctx.x))
    blend(ref, skin, pm)
    # rim light: mask minus shifted mask
    sh = np.roll(np.roll(pm, -int(0.012 * ctx.W), axis=1), int(0.004 * ctx.H), axis=0)
    rim = np.clip(pm - sh, 0, 1)
    rim = to_arr(to_img(rim).filter(ImageFilter.GaussianBlur(3 * ctx.H / 1000)))[..., 0] if False else rim
    blend(ref, (0.98, 0.74, 0.52), np.clip(rim * 1.4, 0, 1) * smooth(0.3, 0.75, 1 - ctx.y))
    hair = poly_mask(ctx, [(0.27, 0.28), (0.30, 0.19), (0.45, 0.125), (0.585, 0.165), (0.60, 0.215), (0.52, 0.235), (0.46, 0.29), (0.43, 0.40), (0.40, 0.50), (0.355, 0.51), (0.30, 0.40)], 3)
    blend(ref, (0.08, 0.07, 0.09), hair)
    ellipse(ctx, ref, 0.245, 0.30, 0.075, 0.07, (0.08, 0.07, 0.09), soft=0.008)
    ellipse(ctx, ref, 0.245, 0.29, 0.03, 0.025, (0.30, 0.22, 0.20), soft=0.02, alpha=0.5)
    ellipse(ctx, ref, 0.455, 0.385, 0.022, 0.034, (0.30, 0.30, 0.38), soft=0.006)
    ellipse(ctx, ref, 0.462, 0.43, 0.006, 0.006, (0.92, 0.76, 0.44), soft=0.003)
    # garment
    blend(ref, (0.42, 0.18, 0.16), poly_mask(ctx, [(0.08, 1.02), (0.16, 0.82), (0.36, 0.72), (0.56, 0.80), (0.80, 0.86), (0.95, 1.02)], 4))
    blend(ref, (0.62, 0.30, 0.22), poly_mask(ctx, [(0.56, 0.80), (0.80, 0.86), (0.95, 1.02), (0.72, 1.02)], 8) * 0.7)
    return ref, dict(ground=(0.26, 0.24, 0.30), flow=flow_const(ctx, 0.3, 1, 0.6), radii=(48, 28, 15, 8, 4), jit=0.03, T=0.045)

# ---------- 08 Night Garden, Peonies — botanical
def peonies(ctx):
    ref = lerp((0.06, 0.09, 0.08), (0.14, 0.18, 0.14), ctx.fbm(3))
    rng = random.Random(ctx.seed)
    for i in range(30):
        cx, cy = rng.uniform(0, 1), rng.uniform(0.15, 1)
        ang = rng.uniform(0, math.pi)
        col = rng.choice([(0.18, 0.32, 0.20), (0.26, 0.42, 0.24), (0.12, 0.22, 0.14), (0.34, 0.48, 0.30)])
        ellipse(ctx, ref, cx, cy, rng.uniform(0.04, 0.08), rng.uniform(0.012, 0.025), col, ang=ang, soft=0.004)
    for pts in [[(0.3, 0.45), (0.34, 0.7), (0.30, 1.02)], [(0.66, 0.38), (0.62, 0.7), (0.66, 1.02)], [(0.52, 0.72), (0.50, 1.02)]]:
        blend(ref, (0.20, 0.30, 0.16), line_mask(ctx, pts, 0.008, 2))
    def peony(cx, cy, R, c_in, c_out, seed):
        r2 = random.Random(seed)
        ellipse(ctx, ref, cx, cy + R * 0.15, R * 1.05, R * 0.9, (0.05, 0.06, 0.05), soft=R * 0.5, alpha=0.6)
        rings = 6
        for ri in range(rings, 0, -1):
            f = ri / rings
            n = 5 + ri * 2
            for p in range(n):
                a = p / n * 2 * math.pi + r2.uniform(-0.2, 0.2) + ri
                rr = R * f * 0.72
                px = cx + math.cos(a) * rr / ctx.a; py = cy + math.sin(a) * rr * 0.8
                t = 1 - f
                col = tuple(np.array(c_out) * (1 - t) + np.array(c_in) * t)
                col = tuple(np.clip(np.array(col) * r2.uniform(0.85, 1.08), 0, 1))
                ellipse(ctx, ref, px, py, R * 0.34 * (0.6 + 0.5 * f), R * 0.22 * (0.6 + 0.5 * f), col, ang=a, soft=R * 0.06)
                ellipse(ctx, ref, px + math.cos(a) * R * 0.05 / ctx.a, py + math.sin(a) * R * 0.05, R * 0.2 * f, R * 0.08 * f, tuple(np.clip(np.array(col) * 1.15, 0, 1)), ang=a, soft=R * 0.08, alpha=0.5)
        ellipse(ctx, ref, cx, cy, R * 0.16, R * 0.13, c_in, soft=R * 0.05)
    peony(0.30, 0.40, 0.19, (0.62, 0.12, 0.30), (0.96, 0.66, 0.72), 1)
    peony(0.68, 0.33, 0.15, (0.86, 0.74, 0.48), (0.97, 0.95, 0.90), 2)
    peony(0.52, 0.70, 0.13, (0.70, 0.18, 0.34), (0.94, 0.56, 0.62), 3)
    ellipse(ctx, ref, 0.84, 0.62, 0.035, 0.045, (0.74, 0.22, 0.36), soft=0.01)
    ellipse(ctx, ref, 0.14, 0.75, 0.03, 0.04, (0.90, 0.60, 0.66), soft=0.01)
    return ref, dict(ground=(0.12, 0.14, 0.12), flow=flow_swirl(ctx, 3, 1.0), radii=(44, 26, 14, 8, 4), jit=0.035, T=0.05)

# ---------- 09 The Long Afternoon — statement canvas, 2:1
def longafternoon(ctx):
    ref = lerp((0.98, 0.90, 0.76), (0.96, 0.74, 0.52), smooth(0.0, 0.45, ctx.y))
    sun = np.sqrt((ctx.X - 0.70 * ctx.a) ** 2 + (ctx.y - 0.26) ** 2)
    blend(ref, (1.0, 0.82, 0.55), smooth(0.35, 0.0, sun) * 0.5)
    blend(ref, (0.97, 0.62, 0.30), smooth(0.115, 0.11, sun))
    cols = [(0.55, 0.52, 0.40), (0.78, 0.50, 0.30), (0.72, 0.38, 0.24), (0.86, 0.66, 0.34), (0.48, 0.48, 0.28), (0.66, 0.34, 0.22), (0.30, 0.20, 0.15)]
    edges = [0.40, 0.47, 0.55, 0.64, 0.74, 0.84, 0.93]
    for i, (e, c) in enumerate(zip(edges, cols)):
        und = e + (ctx.fbm(2.5, 1, 3) - 0.5) * 0.08 + np.sin(ctx.x * (3 + i) + i) * 0.015
        blend(ref, lerp(c, np.clip(np.array(c) * 1.12, 0, 1), ctx.fbm(10, 4, 2)), smooth(-0.003, 0.003, ctx.y - und))
    rng = random.Random(9)
    for i in range(9):
        cx = 0.12 + i * 0.022 + rng.uniform(-0.004, 0.004)
        hgt = rng.uniform(0.04, 0.07)
        ellipse(ctx, ref, cx, 0.47 - hgt * 0.5, 0.008, hgt * 0.55, (0.18, 0.20, 0.12), soft=0.003)
    return ref, dict(ground=(0.70, 0.46, 0.30), flow=flow_const(ctx, 1, 0, 0.12), radii=(70, 40, 22, 12, 6), maxlen=12, jit=0.035)

# ---------- 10 Measure for Rooms — geometric abstract
def measure(ctx):
    ref = lerp((0.86, 0.82, 0.74), (0.80, 0.76, 0.68), ctx.fbm(2))
    def rect(x0, y0, x1, y1, col, a=1.0):
        blend(ref, col, poly_mask(ctx, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 0.8) * a)
    rect(0.08, 0.10, 0.58, 0.62, (0.16, 0.38, 0.40))
    rect(0.40, 0.30, 0.90, 0.78, (0.72, 0.58, 0.30), 0.92)
    rect(0.40, 0.30, 0.58, 0.62, (0.34, 0.40, 0.28))
    rect(0.14, 0.70, 0.34, 0.90, (0.62, 0.28, 0.18))
    rect(0.66, 0.08, 0.92, 0.22, (0.15, 0.15, 0.15))
    d = np.sqrt((ctx.X - 0.58) ** 2 + (ctx.y - 0.62) ** 2)
    q = smooth(0.0015, -0.0015, d - 0.22) * (ctx.x > 0.58) * (ctx.y > 0.62)
    blend(ref, (0.70, 0.78, 0.82), q.astype(np.float32))
    for xx in (0.24, 0.74):
        rect(xx, 0.04, xx + 0.004, 0.96, (0.20, 0.19, 0.17), 0.9)
    rect(0.04, 0.66, 0.96, 0.664, (0.20, 0.19, 0.17), 0.9)
    return ref, dict(ground=(0.74, 0.68, 0.58), flow=flow_const(ctx, 1, 0, 0.05), radii=(40, 22, 12, 7, 4), jit=0.025, T=0.04, curv=0.9, impasto=0.8)

# ---------- 11 Strata, Salt & Iron — textured mixed media
def strata(ctx):
    v = ctx.y + (ctx.fbm(2, 1.5, 4) - 0.5) * 0.25
    cols = [(0.38, 0.42, 0.45), (0.90, 0.88, 0.82), (0.55, 0.25, 0.14), (0.25, 0.16, 0.12), (0.78, 0.60, 0.36), (0.86, 0.84, 0.78), (0.46, 0.22, 0.13), (0.30, 0.32, 0.34)]
    ref = ctx.full(cols[0])
    for i, c in enumerate(cols[1:]):
        e = (i + 1) / len(cols)
        blend(ref, lerp(c, np.clip(np.array(c) * 0.8, 0, 1), ctx.fbm(12, 3, 3)), smooth(e - 0.01, e + 0.01, v))
    scr = smooth(0.6, 0.7, ctx.fbm(3, 40, 3))
    blend(ref, (0.92, 0.90, 0.84), scr * 0.45)
    cr = smooth(0.012, 0.0, np.abs(ctx.fbm(6, 6, 4) - 0.5))
    blend(ref, (0.12, 0.08, 0.07), cr * 0.8)
    gold = smooth(0.70, 0.72, ctx.fbm(5)) * smooth(0.4, 0.6, ctx.y) 
    blend(ref, (0.80, 0.66, 0.36), gold)
    return ref, dict(ground=(0.45, 0.30, 0.22), flow=flow_const(ctx, 1, 0.1, 0.25), radii=(72, 40, 22, 12, 6), maxlen=10, jit=0.06, knife=True, impasto=1.8, curv=0.7)

# ---------- 12 Lemon Grove Pattern — contemporary decorative
def lemongrove(ctx):
    ref = lerp((0.80, 0.45, 0.30), (0.74, 0.40, 0.27), ctx.fbm(3))
    rng = random.Random(12)
    border = 0.045
    rows, colsn = 7, 5
    for r in range(rows):
        for c in range(colsn):
            cx = (c + 0.5 + (0.5 if r % 2 else 0)) / colsn
            cy = (r + 0.5) / rows
            if cx > 1.02: continue
            cx += rng.uniform(-0.01, 0.01); cy += rng.uniform(-0.008, 0.008)
            for s in (-1, 1):
                a = -0.9 * s + rng.uniform(-0.2, 0.2)
                ellipse(ctx, ref, cx + s * 0.055 / ctx.a * 1.2, cy - 0.035, 0.055, 0.02, (0.17, 0.38, 0.26), ang=a, soft=0.004)
                ellipse(ctx, ref, cx + s * 0.055 / ctx.a * 1.2, cy - 0.037, 0.04, 0.006, (0.30, 0.52, 0.34), ang=a, soft=0.004, alpha=0.6)
            ellipse(ctx, ref, cx, cy + 0.01, 0.038, 0.03, (0.98, 0.80, 0.22), ang=0.3, soft=0.004)
            ellipse(ctx, ref, cx - 0.008, cy + 0.0, 0.016, 0.01, (1.0, 0.94, 0.62), ang=0.3, soft=0.008, alpha=0.8)
            ellipse(ctx, ref, cx + 0.012, cy + 0.02, 0.02, 0.012, (0.86, 0.60, 0.14), ang=0.3, soft=0.01, alpha=0.7)
            bx, by = cx + 0.5 / colsn, cy + 0.5 / rows
            for k in range(5):
                a = k / 5 * 2 * math.pi
                ellipse(ctx, ref, bx + math.cos(a) * 0.012 / ctx.a, by + math.sin(a) * 0.012, 0.009, 0.009, (0.97, 0.93, 0.84), soft=0.003)
            ellipse(ctx, ref, bx, by, 0.006, 0.006, (0.95, 0.70, 0.20), soft=0.003)
    fr = 1 - (smooth(border - 0.004, border, ctx.x) * smooth(border - 0.004, border, 1 - ctx.x) * smooth(border - 0.004, border, ctx.y * ctx.H / ctx.W * ctx.a) * smooth(border - 0.004, border, 1 - ctx.y))
    blend(ref, (0.94, 0.88, 0.74), fr)
    return ref, dict(ground=(0.62, 0.36, 0.24), flow=flow_swirl(ctx, 3, 1.0), radii=(36, 20, 11, 6, 4), jit=0.03, T=0.04)

WORKS = {
    'tidewater-hymn': (tidewater, 1.5),
    'red-weather-rising': (redweather, 1.2),
    'quiet-field-no-4': (quietfield, 0.75),
    'the-reader-at-noon': (reader, 0.8),
    'understory-after-rain': (understory, 0.8),
    'carnival-of-small-hours': (carnival, 1.0),
    'blue-hour-turning': (bluehour, 2 / 3),
    'night-garden-peonies': (peonies, 0.82),
    'the-long-afternoon': (longafternoon, 2.0),
    'measure-for-rooms': (measure, 1.0),
    'strata-salt-and-iron': (strata, 4 / 3),
    'lemon-grove-pattern': (lemongrove, 0.75),
}

def run(name, long=1800, seed=None):
    fn, ar = WORKS[name]
    if ar >= 1: W, H = long, int(round(long / ar))
    else: H, W = long, int(round(long * ar))
    s = seed if seed is not None else abs(hash(name)) % 10000
    s = sum(map(ord, name)) * 7
    ctx = Ctx(W, H, s)
    ref, params = fn(ctx)
    # broken colour: low-frequency tonal and hue drift so strokes read as paint, not fill
    v = (ctx.fbm(7) - 0.5)
    hue = np.stack([ctx.fbm(5) - 0.5, ctx.fbm(5) - 0.5, ctx.fbm(5) - 0.5], -1)
    ref = np.clip(ref * (1 + 0.16 * v[..., None]) + hue * 0.06, 0, 1)
    to_img(ref).save(os.path.join(OUT, f'{name}-ref.png'))
    img = paint(ref, s, **params)
    to_img(img).save(os.path.join(OUT, f'{name}.png'))
    return name

if __name__ == '__main__':
    from multiprocessing import Pool
    long = int(sys.argv[1]); names = sys.argv[2:] or list(WORKS)
    with Pool(min(8, len(names))) as p:
        for n in p.imap_unordered(lambda_run := None or __import__('functools').partial(run, long=long), names):
            print('done', n, flush=True)
