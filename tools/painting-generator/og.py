import sys
from PIL import Image, ImageDraw, ImageFilter
R = sys.argv[1]
W, H = 1200, 630
bg = Image.new('RGB', (W, H), (17, 17, 16))
# warm spotlights
spot = Image.new('L', (W, H), 0); d = ImageDraw.Draw(spot)
for cx in (300, 640, 960):
    d.ellipse([cx - 210, 40, cx + 210, 560], fill=70)
spot = spot.filter(ImageFilter.GaussianBlur(90))
bg = Image.composite(Image.new('RGB', (W, H), (90, 78, 62)), bg, spot)
def put(name, cx, cy, h, fw=10, col=(30, 28, 25)):
    a = Image.open(f'out/{name}.png').convert('RGB')
    w = round(h * a.width / a.height); a = a.resize((w, h), Image.LANCZOS)
    fr = Image.new('RGB', (w + 2 * fw, h + 2 * fw), col); fr.paste(a, (fw, fw))
    sh = Image.new('L', (W, H), 0); x0, y0 = cx - fr.width // 2, cy - fr.height // 2
    ImageDraw.Draw(sh).rectangle([x0 + 4, y0 + 14, x0 + fr.width + 4, y0 + fr.height + 22], fill=170)
    nonlocal_bg = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), bg, sh.filter(ImageFilter.GaussianBlur(16)))
    nonlocal_bg.paste(fr, (x0, y0)); return nonlocal_bg
bg = put('blue-hour-turning', 300, 300, 400)
bg = put('the-long-afternoon', 680, 250, 250)
bg = put('night-garden-peonies', 1000, 330, 360, col=(236, 232, 224))
bg.save(f'{R}/assets/og.jpg', quality=86)
