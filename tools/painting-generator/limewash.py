import numpy as np
from PIL import Image
import sys
W, H = 1024, 768
rng = np.random.default_rng(7)
fy = np.fft.fftfreq(H)[:, None]; fx = np.fft.fftfreq(W)[None, :]
def field(scale, aniso=None, seed=0):
    r = np.random.default_rng(seed)
    n = r.standard_normal((H, W))
    F = np.fft.fft2(n)
    if aniso is None:
        f = np.sqrt(fx**2 + fy**2)
        k = np.exp(-(f * scale) ** 2)
    else:
        th, ratio = aniso
        u = fx*np.cos(th) + fy*np.sin(th); v = -fx*np.sin(th) + fy*np.cos(th)
        k = np.exp(-((u*scale)**2 + (v*scale*ratio)**2))
    out = np.real(np.fft.ifft2(F * k))
    return (out - out.mean()) / out.std()
clouds = field(160, seed=1)*0.7 + field(55, seed=2)*0.35
# limewash: crossing brush sweeps at roughly +-38 degrees, long along stroke
sw1 = field(34, (np.radians(32), 4.5), seed=3)
sw2 = field(34, (np.radians(-40), 4.5), seed=4)
mask = (field(60, seed=5) > 0).astype(float)
mask = np.clip((field(60, seed=5))*1.5 + .5, 0, 1)
sweeps = sw1*mask + sw2*(1-mask)
fine = field(1.6, seed=6)
t = clouds*0.75 + sweeps*0.30 + fine*0.08
t = np.tanh(t*0.9)
base = np.array([233, 228, 218], float)   # #e9e4da
warm = np.array([214, 204, 188], float)    # deeper, warmer pigment
lite = np.array([244, 241, 234], float)
amt = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
a = t[..., None]*amt
img = np.where(a < 0, base + (warm-base)*(-a), base + (lite-base)*a)
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(sys.argv[2], 'WEBP', quality=82, method=6)
