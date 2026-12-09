# Replace the baked-in price counter on the forest shot with a new one.
# python3 -I src/reprice.py <edit.mp4> <raw_forest.mp4> <final_price> <out_patch_dir>
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
EDIT, RAW, PRICE, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
T0, T1, OFF = 8.633, 11.567, 8.375            # shot window in the edit; raw time = edit time - OFF
C_IN, C_END, LIME_AT = 8.70, 10.20, 10.27      # counter timing measured from the original
X0, X1, Y0, Y1, FEATHER = 90, 990, 315, 555, 34
FONT = ImageFont.truetype('/home/user/Motion-graphics-skill/projects/car-merge/assets/fonts/vazirmatn/Vazirmatn-Black.ttf', 146)
LIME = (182, 255, 59)
fa = lambda s: s.translate(str.maketrans('0123456789', '۰۱۲۳۴۵۶۷۸۹'))

def frames(path, vf):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.uint8).reshape(-1, 1920, 1080, 3)
ed = frames(EDIT, 'null'); raw = frames(RAW, 'scale=-2:1920:flags=lanczos,crop=1080:1920')
mask = np.zeros((1920, 1080), np.float32); mask[Y0:Y1, X0:X1] = 1
mask = cv2.GaussianBlur(mask, (0, 0), FEATHER / 2)[..., None]

def label(t):
    k = min(1, max(0, (t - C_IN) / (C_END - C_IN))); v = int(round(PRICE * (1 - (1 - k) ** 3) / 100) * 100)
    lime = t >= LIME_AT; a = min(1, max(0, (t - C_IN) / 0.25))
    punch = 1 + 0.08 * np.sin(np.pi * min(1, max(0, (t - LIME_AT) / 0.25)))
    s = '$' + fa(f'{v:,}')
    img = Image.new('RGBA', (1080, 600), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    w = d.textlength(s, font=FONT); x, y = 540 - w / 2, 435 - 95
    sh = Image.new('RGBA', img.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x, y + 6), s, font=FONT, fill=(0, 0, 0, 190))
    img = Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(img); d.text((x, y), s, font=FONT, fill=(LIME if lime else (255, 255, 255)) + (255,), stroke_width=3, stroke_fill=(20, 24, 20, 150))
    if punch != 1: img = img.resize((int(1080 * punch), int(600 * punch)), Image.LANCZOS).crop((int((1080 * punch - 1080) / 2), int((435 * punch - 435)), int((1080 * punch - 1080) / 2) + 1080, int(435 * punch - 435) + 600))
    arr = np.asarray(img).astype(np.float32) / 255; arr[..., 3] *= a; return arr

import os; os.makedirs(OUT, exist_ok=True)
f0, f1 = int(round(T0 * 30)), int(round(T1 * 30))
for i in range(f0, f1):
    t = i / 30; e = ed[i].astype(np.float32); r = raw[min(len(raw) - 1, int(round((t - OFF) * 24)))].astype(np.float32)
    ref = (slice(620, 1880), slice(0, 1080)); out = e.copy()
    for c in range(3):                              # match the edit's grade with a per-frame linear fit
        A = np.vstack([r[ref][..., c].ravel(), np.ones(r[ref][..., c].size)]).T
        g, b = np.linalg.lstsq(A, e[ref][..., c].ravel(), rcond=None)[0]
        out[..., c] = e[..., c] * (1 - mask[..., 0]) + np.clip(r[..., c] * g + b, 0, 255) * mask[..., 0]
    L = label(t); top = out[0:600]; top[:] = top * (1 - L[..., 3:]) + L[..., :3] * 255 * L[..., 3:]
    cv2.imwrite(f'{OUT}/{i - f0:05d}.png', cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
print('patched frames', f1 - f0, 'start frame', f0)
