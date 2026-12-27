"""Slice generated Archer/Mage hero + effect sheets (magenta/green chroma).

Hero 6x3 -> public/assets/skills/<kind>.png (192x112 frames, feet 104)
Effects -> public/assets/skills/{archer,mage}-<name>.png (128x96 frames)
Icons: effect crops -> icon-{archer,mage}-{1,2,3}.png (32x32, CSS gold frame)
Labels on effect sheets are cropped out (x offset). NEAREST only.
"""
from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

OUT = 'public/assets/skills'
os.makedirs(OUT, exist_ok=True)
SRC = '/home/hatch/workspace/imagine_media'

def chroma(path, x0=0):
    im = Image.open(path).convert('RGB').crop((x0, 0, Image.open(path).width, Image.open(path).height))
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = np.median(np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3),
                                   a[-12:, :12].reshape(-1, 3), a[-12:, -12:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 30) / 50 * 255, 0, 255)
    edge = dist < 200
    if bg[1] > bg[0] and bg[1] > bg[2]:  # green screen: despill green
        spill = np.clip(g - np.maximum(r, b), 0, None)
        g = np.where(edge, g - spill * 0.92, g)
    else:  # magenta screen: despill red/blue
        spill = np.clip(np.minimum(r, b) - g, 0, None)
        r = np.where(edge, r - spill * 0.9, r)
        b = np.where(edge, b - spill * 0.9, b)
    rgba = np.dstack([np.clip(r, 0, 255), np.clip(g, 0, 255), np.clip(b, 0, 255), alpha]).astype(np.uint8)
    rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
    rgba[rgba[:, :, 3] < 28, 3] = 0
    return rgba

def cells(rgba, cols, rows):
    h, w = rgba.shape[:2]
    out = []
    for row in range(rows):
        line = []
        for col in range(cols):
            x0, x1 = round(col * w / cols), round((col + 1) * w / cols)
            y0, y1 = round(row * h / rows), round((row + 1) * h / rows)
            cell = rgba[y0:y1, x0:x1].copy()
            # Drop neighbour-frame fragments/labels touching a cell edge.
            lab, count = ndimage.label(cell[:, :, 3] > 24)
            if count > 1:
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, count + 1))
                largest = float(sizes.max())
                for cid, size in enumerate(sizes, 1):
                    ys_c, xs_c = np.where(lab == cid)
                    touches = xs_c.min() == 0 or xs_c.max() == cell.shape[1] - 1 or ys_c.min() == 0 or ys_c.max() == cell.shape[0] - 1
                    if (touches and size < largest * 0.35) or size < 24:
                        cell[lab == cid, 3] = 0
            ys, xs = np.where(cell[:, :, 3] > 24)
            if len(xs) == 0:
                line.append(None)
            else:
                box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                line.append((Image.fromarray(cell[box[1]:box[3], box[0]:box[2]], 'RGBA'), box, (x1 - x0, y1 - y0)))
        out.append(line)
    return out

def report(name, strip):
    a = np.array(strip)
    magenta = int(((a[:, :, 0] > 190) & (a[:, :, 1] < 90) & (a[:, :, 2] > 190) & (a[:, :, 3] > 24)).sum())
    green = int(((a[:, :, 1] > 200) & (a[:, :, 0] < 90) & (a[:, :, 2] < 90) & (a[:, :, 3] > 24)).sum())
    print(name, strip.size, 'magenta', magenta, 'green', green)

def hero_sheet(pattern, kinds):
    path = glob.glob(f'{SRC}/*{pattern}*')[0]
    grid = cells(chroma(path), 6, 3)
    heights = [c[0].height for row in grid for c in row if c]
    scale = 57 / float(np.median(heights))
    print(kinds[0], 'scale', round(scale, 4))
    FW, FH, FOOT, OX = 192, 112, 104, 64
    for row, kind in enumerate(kinds):
        strip = Image.new('RGBA', (6 * FW, FH), (0, 0, 0, 0))
        for col, cell in enumerate(grid[row]):
            if not cell:
                continue
            crop, box, cell_size = cell
            nw, nh = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
            if nw > FW - 4:
                shrink = (FW - 4) / nw
                nw, nh = FW - 4, max(1, round(nh * shrink))
            if nh > FOOT:
                shrink = FOOT / nh
                nh, nw = FOOT, max(1, round(nw * shrink))
            crop = crop.resize((nw, nh), Image.NEAREST)
            cx = (box[0] + box[2]) / 2 - cell_size[0] / 2
            x = round(col * FW + OX + cx * scale - nw / 2)
            x = max(col * FW, min(col * FW + FW - nw, x))
            strip.alpha_composite(crop, (x, FOOT - nh))
        strip.save(f'{OUT}/{kind}.png', optimize=True)
        report(kind, strip)

def effect_sheet(pattern, prefix, names, rows, cols, x0, pick=None):
    path = glob.glob(f'{SRC}/*{pattern}*')[0]
    grid = cells(chroma(path, x0), cols, rows)
    EW, EH = 128, 96
    strips = {}
    for row, name in enumerate(names):
        idx = pick or list(range(cols))
        chosen = [grid[row][i] if i < cols else None for i in idx][:6]
        present = [c for c in chosen if c]
        if not present:
            print('EMPTY', prefix, name); continue
        max_w = max(c[0].width for c in present)
        max_h = max(c[0].height for c in present)
        scale = min(112 / max_w, 82 / max_h)
        strip = Image.new('RGBA', (6 * EW, EH), (0, 0, 0, 0))
        for col, cell in enumerate(chosen):
            if not cell:
                continue
            crop = cell[0]
            nw, nh = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
            crop = crop.resize((nw, nh), Image.NEAREST)
            strip.alpha_composite(crop, (col * EW + (EW - nw) // 2, (EH - nh) // 2))
        strip.save(f'{OUT}/{prefix}-{name}.png', optimize=True)
        strips[name] = strip
        report(f'{prefix}-{name}', strip)
    return strips

def icon_from(strip, frame, out_name):
    cell = strip.crop((frame * 128, 0, frame * 128 + 128, 96))
    box = cell.getbbox()
    if box:
        cell = cell.crop(box)
    cell.thumbnail((30, 30), Image.NEAREST)
    icon = Image.new('RGBA', (32, 32), (10, 12, 28, 255))
    icon.alpha_composite(cell, ((32 - cell.width) // 2, (32 - cell.height) // 2))
    icon.save(f'{OUT}/{out_name}.png', optimize=True)
    report(out_name, icon)


def manual_effects(pattern, prefix, rows):
    """Crop by measured frame centres: generated sheets have labels and
    uneven spacing, so an equal grid clips frames / includes neighbours."""
    path = glob.glob(f'{SRC}/*{pattern}*')[0]
    rgba = chroma(path)
    strips = {}
    for name, cy, centers, crop_w, crop_h in rows:
        crops = []
        for cx in centers:
            x0, x1 = max(0, cx - crop_w // 2), min(rgba.shape[1], cx + crop_w // 2)
            y0, y1 = max(0, cy - crop_h // 2), min(rgba.shape[0], cy + crop_h // 2)
            cell = rgba[y0:y1, x0:x1].copy()
            lab, count = ndimage.label(cell[:, :, 3] > 24)
            if count > 1:
                sizes = ndimage.sum(np.ones_like(lab), lab, range(1, count + 1))
                largest = float(sizes.max())
                for cid, size in enumerate(sizes, 1):
                    ys_c, xs_c = np.where(lab == cid)
                    touches = xs_c.min() == 0 or xs_c.max() == cell.shape[1] - 1
                    if (touches and size < largest * 0.5) or size < 20:
                        cell[lab == cid, 3] = 0
            ys, xs = np.where(cell[:, :, 3] > 24)
            crops.append(Image.fromarray(cell[ys.min():ys.max()+1, xs.min():xs.max()+1], 'RGBA') if len(xs) else None)
        present = [c for c in crops if c]
        scale = min(112 / max(c.width for c in present), 82 / max(c.height for c in present))
        strip = Image.new('RGBA', (6 * 128, 96), (0, 0, 0, 0))
        for col, crop in enumerate(crops[:6]):
            if not crop: continue
            nw, nh = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
            strip.alpha_composite(crop.resize((nw, nh), Image.NEAREST), (col * 128 + (128 - nw) // 2, (96 - nh) // 2))
        strip.save(f'{OUT}/{prefix}-{name}.png', optimize=True)
        strips[name] = strip
        report(f'{prefix}-{name}', strip)
    return strips

hero_sheet('0a3502e0', ['piercing-arrow', 'arrow-rain', 'explosive-arrow'])
hero_sheet('428e96de', ['fireball', 'frost-ring', 'starfall'])

archer = manual_effects('9861a2c5', 'archer', [
    ('arrow', 130, [285, 455, 625, 965, 1305, 1475], 190, 90),
    ('pierce', 390, [285, 560, 1080, 1320, 1500, 1500], 270, 150),
    ('falling', 620, [285, 455, 625, 965, 1305, 1475], 190, 260),
    ('explosion', 880, [285, 450, 620, 990, 1180, 1510], 300, 260),
    ('trap', 1140, [285, 455, 625, 965, 1305, 1475], 190, 230),
    ('target', 1420, [285, 430, 580, 580, 430, 285], 190, 230),
])
mage = manual_effects('63cba802', 'mage', [
    (name, cy, [300, 505, 715, 930, 1150, 1410], 240, 190)
    for name, cy in [('flame', 105), ('ball', 300), ('explosion', 500), ('ring', 700),
                     ('block', 900), ('star', 1080), ('impact', 1280), ('frost', 1470)]
])

icon_from(archer['pierce'], 2, 'icon-archer-1')
icon_from(archer['falling'], 3, 'icon-archer-2')
icon_from(archer['explosion'], 3, 'icon-archer-3')
icon_from(mage['ball'], 3, 'icon-mage-1')
icon_from(mage['ring'], 3, 'icon-mage-2')
icon_from(mage['star'], 2, 'icon-mage-3')
