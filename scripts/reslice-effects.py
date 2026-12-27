"""Re-slice Archer/Mage effect sheets with valley splits.

The generated sheets do not use a uniform grid (labels on the left,
irregular frame spacing), so the old uniform-grid slice cut frames in
half and bled neighbours + label fragments into strips. Here each row
band is split at the emptiest columns near the ideal boundaries.
Output: public/assets/skills/{archer,mage}-<name>.png (6x 128x96) + icons.
"""
from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

OUT = 'public/assets/skills'
SRC = '/home/hatch/workspace/imagine_media'

def chroma(path):
    im = Image.open(path).convert('RGB')
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = np.median(np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3),
                                   a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 30) / 50 * 255, 0, 255)
    edge = dist < 200
    if bg[1] > bg[0] and bg[1] > bg[2]:
        spill = np.clip(g - np.maximum(r, b), 0, None)
        g = np.where(edge, g - spill * 0.92, g)
    else:
        spill = np.clip(np.minimum(r, b) - g, 0, None)
        r = np.where(edge, r - spill * 0.9, r)
        b = np.where(edge, b - spill * 0.9, b)
    rgba = np.dstack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255), alpha]).astype(np.uint8)
    rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
    rgba[rgba[:, :, 3] < 28, 3] = 0
    return rgba

def clean(rgba, label_x):
    """Drop label zone, ground lines and tiny stray specks."""
    rgba = rgba.copy()
    rgba[:, :label_x, 3] = 0
    mask = rgba[:, :, 3] > 24
    lab, n = ndimage.label(mask)
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        h = sl[0].stop - sl[0].start
        w = sl[1].stop - sl[1].start
        area = int((lab[sl] == i).sum())
        if area < 45 or (h <= 9 and w > 46):  # specks / ground lines
            rgba[:, :, 3][lab == i] = 0
    return rgba

def row_cells(rgba, center_y, half_h, label_x, count, search):
    y0, y1 = center_y - half_h, center_y + half_h
    band = rgba[y0:y1]
    col = (band[:, :, 3] > 24).sum(0).astype(np.float32)
    col = ndimage.uniform_filter1d(col, 15)
    width = rgba.shape[1]
    centers = [305, 485, 700, 950, 1200, 1450] if count == 6 else \
        [288, 456, 624, 792, 960, 1128, 1296, 1464]
    splits = [label_x]
    for i in range(1, count):
        ideal = (centers[i - 1] + centers[i]) / 2
        lo, hi = int(ideal - search), int(ideal + search)
        splits.append(lo + int(np.argmin(col[lo:hi])))
    splits.append(width)
    cells = []
    for i in range(count):
        cell = band[:, splits[i]:splits[i + 1]]
        ys, xs = np.where(cell[:, :, 3] > 24)
        if len(xs) == 0:
            cells.append(None)
        else:
            box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            cells.append(Image.fromarray(cell[box[1]:box[3], box[0]:box[2]], 'RGBA'))
    return cells

def make_strip(cells, pick):
    chosen = [cells[i] for i in pick]
    present = [c for c in chosen if c]
    max_w = max(c.width for c in present)
    max_h = max(c.height for c in present)
    scale = min(116 / max_w, 86 / max_h)
    strip = Image.new('RGBA', (6 * 128, 96), (0, 0, 0, 0))
    for col, cell in enumerate(chosen):
        if not cell:
            continue
        nw, nh = max(1, round(cell.width * scale)), max(1, round(cell.height * scale))
        crop = cell.resize((nw, nh), Image.NEAREST)
        strip.alpha_composite(crop, (col * 128 + (128 - nw) // 2, (96 - nh) // 2))
    return strip

def recolor(strip, fn):
    a = np.array(strip).astype(np.float32)
    a[:, :, :3] = fn(a[:, :, 0], a[:, :, 1], a[:, :, 2])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')

def flame_to_blue(r, g, b):
    # orange flame -> blue/violet flamelet (Mage basic attack)
    return np.dstack([b * 0.55 + g * 0.25, g * 0.75 + 30, r * 1.05])

def trap_to_green(r, g, b):
    # red trap glow -> green/gold (Archer palette)
    red = (r > 120) & (r > g * 1.5) & (r > b * 1.5)
    nr = np.where(red, g * 0.8 + 40, r)
    ng = np.where(red, r * 0.85, g)
    nb = np.where(red, b * 0.7, b)
    return np.dstack([nr, ng, nb])

def icon_from(strip, frame, out_name):
    cell = strip.crop((frame * 128, 0, frame * 128 + 128, 96))
    box = cell.getbbox()
    if box:
        cell = cell.crop(box)
    cell.thumbnail((30, 30), Image.NEAREST)
    icon = Image.new('RGBA', (32, 32), (10, 12, 28, 255))
    icon.alpha_composite(cell, ((32 - cell.width) // 2, (32 - cell.height) // 2))
    icon.save(f'{OUT}/{out_name}.png', optimize=True)
    print(out_name, icon.size)

def sheet(pattern, prefix, names, centers, half_h, label_x, count, search, picks):
    path = glob.glob(f'{SRC}/*{pattern}*')[0]
    rgba = clean(chroma(path), label_x)
    strips = {}
    for name, cy in zip(names, centers):
        cells = row_cells(rgba, cy, half_h, label_x, count, search)
        strip = make_strip(cells, picks.get(name, list(range(6))))
        if name == 'flame':
            strip = recolor(strip, flame_to_blue)
        if name == 'trap':
            strip = recolor(strip, trap_to_green)
        strip.save(f'{OUT}/{prefix}-{name}.png', optimize=True)
        strips[name] = strip
        print(prefix, name, [None if c is None else c.size for c in cells])
    return strips

archer = sheet('9861a2c5', 'archer',
               ['arrow', 'pierce', 'falling', 'explosion', 'trap', 'target'],
               centers=[135, 387, 622, 920, 1186, 1457], half_h=125,
               label_x=250, count=8, search=28,
               picks={**{k: [0, 1, 3, 4, 6, 7] for k in
                         ['arrow', 'pierce', 'falling', 'trap', 'target']},
                      'explosion': [0, 1, 3, 5, 6, 7]})
mage = sheet('63cba802', 'mage',
             ['flame', 'ball', 'explosion', 'ring', 'block', 'star', 'impact', 'frost'],
             centers=[100, 295, 490, 685, 880, 1075, 1270, 1465], half_h=96,
             label_x=255, count=6, search=28, picks={})

icon_from(archer['pierce'], 2, 'icon-archer-1')
icon_from(archer['falling'], 3, 'icon-archer-2')
icon_from(archer['explosion'], 3, 'icon-archer-3')
icon_from(mage['ball'], 3, 'icon-mage-1')
icon_from(mage['ring'], 3, 'icon-mage-2')
icon_from(mage['star'], 2, 'icon-mage-3')
