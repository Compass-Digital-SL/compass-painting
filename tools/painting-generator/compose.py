import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
R = sys.argv[1]
ART = os.path.join(R, 'assets/art'); IMG = os.path.join(R, 'assets/img')
P = '../photos/big/'
def save(im, base, widths, q=80):
    for w in widths:
        x = im.copy()
        if x.width > w: x = x.resize((w, round(x.height * w / x.width)), Image.LANCZOS)
        x.save(f'{base}-{w}.webp', 'WEBP', quality=q, method=6)

# 1. paintings
names = [f[:-4] for f in os.listdir('out') if f.endswith('.png') and not f.endswith('-ref.png')]
for n in names:
    im = Image.open(f'out/{n}.png').convert('RGB')
    long = max(im.size)
    for L in (1800, 900):
        x = im if L == long else im.resize((round(im.width * L / long), round(im.height * L / long)), Image.LANCZOS)
        x.save(f'{ART}/{n}-{L}.webp', 'WEBP', quality=84 if L == 1800 else 80, method=6)
# OG-ready master copy for detail crops
def frame(art, fw, color=(28, 27, 25), mat=0, matc=(245, 243, 238), inner=(70, 62, 50)):
    W, H = art.size
    out = Image.new('RGB', (W + 2 * (fw + mat), H + 2 * (fw + mat)), color)
    d = ImageDraw.Draw(out)
    if mat: d.rectangle([fw, fw, W + fw + 2 * mat - 1, H + fw + 2 * mat - 1], fill=matc)
    out.paste(art, (fw + mat, fw + mat))
    # bevel highlight on frame top-left, shade bottom-right
    a = np.asarray(out).astype(np.float32)
    hh, ww = a.shape[:2]
    a[:fw, :] *= 1.18; a[:, :fw] *= 1.1; a[hh - fw:, :] *= 0.8; a[:, ww - fw:] *= 0.86
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def hang(photo, artname, box, fwf=0.035, color=(28, 27, 25), mat=0.0, light=True, shadow=0.42):
    """box = (cx, top, width) in fractions of photo; height from art aspect"""
    ph = photo.copy()
    W, H = ph.size
    art = Image.open(f'out/{artname}.png').convert('RGB')
    cx, top, wf = box
    fw = max(3, int(wf * W * fwf)); m = int(wf * W * mat)
    aw = int(wf * W) - 2 * (fw + m)
    ah = round(aw * art.height / art.width)
    art = art.resize((aw, ah), Image.LANCZOS)
    fr = frame(art, fw, color, m)
    x0 = int(cx * W - fr.width / 2); y0 = int(top * H)
    # lighting from the wall it replaces
    if light:
        reg = np.asarray(ph.crop((x0, y0, x0 + fr.width, y0 + fr.height)).convert('L').filter(ImageFilter.GaussianBlur(fr.width / 25))).astype(np.float32)
        f = np.clip((reg / (np.median(reg) + 1e-3)) ** 0.85, 0.72, 1.12)
        fa = np.asarray(fr).astype(np.float32) * f[..., None]
        fr = Image.fromarray(np.clip(fa, 0, 255).astype(np.uint8))
    # soft drop shadow
    sh = Image.new('L', (W, H), 0)
    off = max(2, fr.width // 45)
    ImageDraw.Draw(sh).rectangle([x0 + off * 0.3, y0 + off, x0 + fr.width + off * 0.3, y0 + fr.height + off * 1.6], fill=int(255 * shadow))
    sh = sh.filter(ImageFilter.GaussianBlur(off * 1.4))
    ph = Image.composite(Image.new('RGB', (W, H), (20, 18, 16)), ph, sh)
    ph.paste(fr, (x0, y0))
    return ph

living = Image.open(P + '06-JIUjvqe2ZHg.jpg').convert('RGB')
save(hang(living, 'red-weather-rising', (0.475, 0.285, 0.235), fwf=0.03), f'{IMG}/space-living', (1600, 900))
bed = Image.open(P + '19-uhQHGyLungI.jpg').convert('RGB')
save(hang(bed, 'quiet-field-no-4', (0.47, 0.165, 0.17), fwf=0.04, color=(236, 232, 224), mat=0.0), f'{IMG}/space-bedroom', (1600, 900))
off = Image.open(P + '34-HWeNwwk7ZA0.jpg').convert('RGB')
Wd, Hd = off.size
# replace the monitor wallpaper with a crop of an original painting
scr = Image.open('out/carnival-of-small-hours.png').convert('RGB')
sx0, sy0, sx1, sy1 = int(0.418 * Wd), int(0.467 * Hd), int(0.643 * Wd), int(0.563 * Hd)
sc = scr.resize((sx1 - sx0, int((sx1 - sx0) * scr.height / scr.width))).crop((0, 0, sx1 - sx0, sy1 - sy0))
sc = Image.fromarray((np.asarray(sc).astype(np.float32) * 0.92).astype(np.uint8))
off.paste(sc, (sx0, sy0))
save(hang(off, 'lemon-grove-pattern', (0.185, 0.115, 0.245), fwf=0.035, color=(122, 92, 60)), f'{IMG}/space-office', (1600, 900))
gal = Image.open(P + '39-p5ncQVrH5ic.jpg').convert('RGB')
save(hang(gal, 'the-long-afternoon', (0.245, 0.33, 0.37), fwf=0.012, color=(240, 238, 232), shadow=0.3), f'{IMG}/space-gallery', (1600, 900))

# 2. photography
for src, name in [('68-F9C_2kfv6kA', 'artist-hand'), ('60-Lp7iAR8vp5M', 'studio-corner'), ('62-XvlbhiTzfWA', 'process-palette'),
                  ('55-D5nh6mCW52c', 'process-brush'), ('56-o6WViBEzOWU', 'process-brushes'), ('47-rixN0q0IamQ', 'process-palette-2')]:
    save(Image.open(P + src + '.jpg').convert('RGB'), f'{IMG}/{name}', (1600, 900), q=78)

# 3. brushwork macros cropped 1:1 from the originals
for n, (fx, fy) in [('strata-salt-and-iron', (0.62, 0.55)), ('night-garden-peonies', (0.30, 0.40)), ('tidewater-hymn', (0.66, 0.42)), ('red-weather-rising', (0.58, 0.45))]:
    im = Image.open(f'out/{n}.png').convert('RGB'); s = 640
    x = int(fx * im.width - s / 2); y = int(fy * im.height - s / 2)
    im.crop((x, y, x + s, y + s)).save(f'{IMG}/macro-{n}.webp', 'WEBP', quality=84, method=6)
print('ok')
