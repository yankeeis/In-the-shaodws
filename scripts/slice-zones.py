"""Slice generated Umdul/Nashum/Veinash + boss sheets into 6-frame strips.

Source sheets: 6 characters in 3x2 grid on #FF00FF (generated images).
Each character -> public/assets/zones/<kind>_{idle,run,attack}.png
Normals 112x96 (feet 90, centre 56), bosses 192x160 (feet 150, centre 96).
Idle/run/attack frames are the same generated figure with bob/lunge offsets
so animation keys match Shoketh; no code-drawn art, NEAREST only.
"""
from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

OUT = 'public/assets/zones'
os.makedirs(OUT, exist_ok=True)
SRC = '/home/hatch/workspace/imagine_media'

SHEETS = [
    ('d9c51cf0', ['dulilk', 'shozi', 'dulzi', 'umzi', 'orudul', 'dultar'], False),
    ('15881fcf', ['umilk', 'nashzi', 'nashilk', 'umketh', 'nashoru', 'umtar'], False),
    ('1c4bec14', ['shotar', 'tarnash', 'veizi', 'shonash', 'veigra', 'nashgra'], False),
    ('ef61fa19', ['dulzigra', 'gradul', 'umgra', 'nashvei', 'oruzi', 'shovei'], True),
]
HEIGHTS = {
    'dulilk': 42, 'shozi': 36, 'dulzi': 34, 'umzi': 34, 'orudul': 48, 'dultar': 55,
    'umilk': 55, 'nashzi': 30, 'nashilk': 42, 'umketh': 52, 'nashoru': 38, 'umtar': 58,
    'shotar': 58, 'tarnash': 55, 'veizi': 48, 'shonash': 50, 'veigra': 62, 'nashgra': 78,
    'dulzigra': 85, 'gradul': 140, 'umgra': 85, 'nashvei': 140, 'oruzi': 85, 'shovei': 145,
}

def chroma(path):
    im = Image.open(path).convert('RGB')
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = np.median(np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3),
                                   a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 30) / 50 * 255, 0, 255)
    edge = dist < 200
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    r = np.where(edge, r - spill * 0.9, r)
    b = np.where(edge, b - spill * 0.9, b)
    rgba = np.dstack([np.clip(r, 0, 255), g, np.clip(b, 0, 255), alpha]).astype(np.uint8)
    rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
    rgba[rgba[:, :, 3] < 28, 3] = 0
    return rgba

def character(rgba, index):
    h, w = rgba.shape[:2]
    col, row = index % 3, index // 3
    x0, x1 = round(col * w / 3), round((col + 1) * w / 3)
    y0, y1 = round(row * h / 2), round((row + 1) * h / 2)
    cell = rgba[y0:y1, x0:x1].copy()
    lab, count = ndimage.label(cell[:, :, 3] > 24)
    if count > 1:
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, count + 1))
        keep = int(np.argmax(sizes)) + 1
        # keep components near the largest (wings/scarves may detach)
        for cid, size in enumerate(sizes, 1):
            if cid != keep and size < sizes.max() * 0.08:
                cell[lab == cid, 3] = 0
    ys, xs = np.where(cell[:, :, 3] > 24)
    return Image.fromarray(cell[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')

for pattern, kinds, boss in SHEETS:
    path = glob.glob(f'{SRC}/*{pattern}*')[0]
    rgba = chroma(path)
    fw, fh, foot, cx = (192, 160, 150, 96) if boss else (112, 96, 90, 56)
    for index, kind in enumerate(kinds):
        crop = character(rgba, index)
        target_h = HEIGHTS[kind]
        scale = target_h / crop.height
        nw = max(1, round(crop.width * scale))
        if nw > fw - 6:
            scale *= (fw - 6) / nw
            nw = fw - 6
            target_h = max(1, round(crop.height * scale))
        figure = crop.resize((nw, target_h), Image.NEAREST)
        rows = {
            'idle': [(0, 0), (0, -1), (0, -2), (0, -1), (0, 0), (0, -1)],
            'run': [(-2, 0), (0, -3), (2, 0), (2, -1), (0, -3), (-2, 0)],
            'attack': [(0, 0), (-3, 0), (7, -2), (10, 0), (4, 0), (0, 0)],
        }
        for row, offsets in rows.items():
            strip = Image.new('RGBA', (6 * fw, fh), (0, 0, 0, 0))
            for frame, (dx, dy) in enumerate(offsets):
                x = frame * fw + cx - nw // 2 + dx
                x = max(frame * fw, min(frame * fw + fw - nw, x))
                strip.alpha_composite(figure, (x, foot - target_h + dy))
            strip.save(f'{OUT}/{kind}_{row}.png', optimize=True)
        a = np.array(figure)
        magenta = int(((a[:, :, 0] > 190) & (a[:, :, 1] < 90) & (a[:, :, 2] > 190) & (a[:, :, 3] > 24)).sum())
        print(kind, figure.size, 'magenta', magenta)
