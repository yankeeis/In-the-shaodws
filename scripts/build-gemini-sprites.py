import sys
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

GRID = (256, 144)
CONFIG = {
    'tarren': {'dir': 'zones', 'frame': (192, 160), 'foot': (96, 150)},
    'umrenzi': {'dir': 'zones', 'frame': (112, 96), 'foot': (56, 90), 'float': True},
}

def native(path):
    a = np.asarray(ImageOps.exif_transpose(Image.open(path)).convert('RGB')).astype(float)
    h, w = a.shape[:2]
    cw, ch = w / GRID[0], h / GRID[1]
    out = np.zeros((GRID[1], GRID[0], 4), 'uint8')
    for y in range(GRID[1]):
        for x in range(GRID[0]):
            cell = a[int((y + .3) * ch):int((y + .7) * ch) + 1, int((x + .3) * cw):int((x + .7) * cw) + 1].reshape(-1, 3)
            r, g, b = np.median(cell, axis=0)
            if min(r, b) - g > 70 and abs(r - b) < 90:
                continue
            out[y, x] = (int(r), int(g), int(b), 255)
    edge = ndimage.binary_dilation(out[..., 3] == 0) & (out[..., 3] > 0)
    rgb = out[..., :3].astype(int)
    spill = edge & (np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] > 18)
    out[spill, :3] = (20, 14, 20)
    return out

def poses(sheet):
    labels, count = ndimage.label(sheet[..., 3] > 0, np.ones((3, 3)))
    sizes = ndimage.sum(sheet[..., 3] > 0, labels, range(1, count + 1))
    main = sorted((np.argsort(-sizes)[:3] + 1), key=lambda i: ndimage.center_of_mass(labels == i)[1])
    centres = [ndimage.center_of_mass(labels == i)[1] for i in main]
    result = [np.zeros_like(sheet) for _ in main]
    for i in range(1, count + 1):
        if sizes[i - 1] < 2:
            continue
        cx = ndimage.center_of_mass(labels == i)[1]
        k = int(np.argmin([abs(cx - c) for c in centres]))
        result[k][labels == i] = sheet[labels == i]
    return result

def parts(pose):
    ys, xs = np.nonzero(pose[..., 3])
    top, bottom = ys.min(), ys.max()
    cut = top + int((bottom - top + 1) * .62)
    belt = np.nonzero(pose[cut - 12:cut - 4, :, 3].sum(axis=0))[0]
    runs = np.split(belt, np.nonzero(np.diff(belt) > 2)[0] + 1)
    core = max(runs, key=len)
    return pose, top, cut, bottom, int(round((core.min() + core.max()) / 2))

def paste(out, region, left, top):
    skip = max(0, -left)
    out.alpha_composite(region.crop((skip, 0, region.width, region.height)), (max(0, left), top))

def placed(pose, frame, foot, dx=0, squash=0, legs=None):
    body, top, cut, bottom, hip = parts(pose)
    feet = np.nonzero(body[bottom - 11:, :, 3])[1]
    left = foot[0] - int(round((feet.min() + feet.max()) / 2)) + dx
    out = Image.new('RGBA', frame)
    low, _, low_cut, low_bottom, low_hip = parts(pose if legs is None else legs)
    paste(out, Image.fromarray(low[low_cut:low_bottom + 1]), left - dx + hip - low_hip, foot[1] - (low_bottom - low_cut))
    base = foot[1] - (low_bottom - low_cut)
    paste(out, Image.fromarray(body[top:cut]), left, base - (cut - top) + squash)
    return out

def floated(pose, frame, foot, dx=0, dy=0):
    ys, xs = np.nonzero(pose[..., 3])
    body = Image.fromarray(pose[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    out = Image.new('RGBA', frame)
    paste(out, body, foot[0] - body.width // 2 + dx, max(0, foot[1] - body.height + 1 + dy))
    return out

for name in sys.argv[1:] or CONFIG:
    c = CONFIG[name]
    stand, walk, act = poses(native(f'reference/gemini/{name}.jpg'))
    print(name, [(int(np.ptp(np.nonzero(p[..., 3])[1])) + 1, int(np.ptp(np.nonzero(p[..., 3])[0])) + 1) for p in (stand, walk, act)])
    rows = {
        'idle': [(stand, 0, 0), (stand, 0, 0), (stand, 0, 1), (stand, 0, 1), (stand, 0, 1), (stand, 0, 0)],
        'run': [(walk, 0, 1), (walk, 1, 0), (walk, 0, 0, act), (walk, 0, 1, act), (walk, 0, 1), (walk, 1, 0)],
        'attack': [(act, 0, 0), (act, -2, 1), (act, -3, 2), (act, 3, 0), (act, 2, 1), (act, 0, 0)],
    }
    draw = placed
    if c.get('float'):
        draw = floated
        rows = {
            'idle': [(stand, 0, 0), (stand, 0, -1), (walk, 0, -1), (walk, 0, 0), (walk, 0, -1), (stand, 0, -1)],
            'run': [(stand, 0, 0), (stand, 0, -1), (walk, 0, -2), (walk, 0, -1), (walk, 0, -2), (stand, 0, -1)],
            'attack': [(walk, -4, 0), (walk, -5, 0), (act, 4, -8), (act, 12, -14), (act, 10, -8), (stand, 0, 0)],
        }
    for row, frames in rows.items():
        w, h = c['frame']
        sheet = Image.new('RGBA', (w * 6, h))
        for i, (pose, dx, squash, *legs) in enumerate(frames):
            sheet.paste(draw(pose, c['frame'], c['foot'], dx, squash, *legs), (i * w, 0))
        sheet.save(f"public/assets/{c['dir']}/{name}_{row}.png")
