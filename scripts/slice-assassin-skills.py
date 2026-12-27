"""Slice Marius-approved Assassin hero/effect/icon generated sheets.

Hero: 6x3 -> public/assets/skills/{shadow-dash,dagger-fan,death-dance}.png
Effects: 6x5 -> public/assets/skills/assassin-{slash,dagger,smoke,cross,blood}.png
Icons: 3 gold-framed icons -> public/assets/skills/icon-assassin-{1,2,3}.png (32x32)
Chroma-key #FF00FF, despill, erode fringe, NEAREST scaling only.
"""
from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

OUT = 'public/assets/skills'
os.makedirs(OUT, exist_ok=True)

def chroma(path):
    im = Image.open(path).convert('RGB')
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = np.median(np.concatenate([a[:12, :12].reshape(-1, 3), a[:12, -12:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 28) / 48 * 255, 0, 255)
    # Despill magenta fringe: pull red/blue toward green near the key colour.
    edge = dist < 190
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    rr = np.where(edge, r - spill * 0.9, r)
    bb = np.where(edge, b - spill * 0.9, b)
    rgba = np.dstack([np.clip(rr, 0, 255), g, np.clip(bb, 0, 255), alpha]).astype(np.uint8)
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
                box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
                line.append((Image.fromarray(cell[box[1]:box[3], box[0]:box[2]], 'RGBA'), box, (x1 - x0, y1 - y0)))
        out.append(line)
    return out

def report(name, strip):
    a = np.array(strip)
    magenta = int(((a[:, :, 0] > 190) & (a[:, :, 1] < 90) & (a[:, :, 2] > 190) & (a[:, :, 3] > 24)).sum())
    print(name, strip.size, 'magenta px', magenta)

# --- Hero sheet: rows are the 3 skills, feet aligned like other skill strips.
hero_path = glob.glob('/home/hatch/workspace/imagine_media/*5551af3d*.webp')[0]
grid = cells(chroma(hero_path), 6, 3)
heights = [c[0].height for row in grid[:2] for c in row if c]
scale = 57 / float(np.median(heights))
print('hero scale', round(scale, 4), 'median height', float(np.median(heights)))
FW, FH, FOOT, OX = 192, 112, 104, 64
for row, kind in enumerate(['shadow-dash', 'dagger-fan', 'death-dance']):
    strip = Image.new('RGBA', (6 * FW, FH), (0, 0, 0, 0))
    for col, cell in enumerate(grid[row]):
        if not cell:
            continue
        crop, box, cell_size = cell
        nw, nh = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
        if nw > FW - 4:
            shrink = (FW - 4) / nw
            nw, nh = FW - 4, max(1, round(nh * shrink))
        crop = crop.resize((nw, nh), Image.NEAREST)
        cx = (box[0] + box[2]) / 2 - cell_size[0] / 2
        x = round(col * FW + OX + cx * scale - nw / 2)
        x = max(col * FW, min(col * FW + FW - nw, x))
        strip.alpha_composite(crop, (x, FOOT - nh))
    strip.save(f'{OUT}/{kind}.png', optimize=True)
    report(kind, strip)

# --- Effects sheet: 5 rows x 6 frames, centred in 128x96 frames.
fx_path = glob.glob('/home/hatch/workspace/imagine_media/*934291f0*.webp')[0]
grid = cells(chroma(fx_path), 6, 5)
EW, EH = 128, 96
for row, name in enumerate(['slash', 'dagger', 'smoke', 'cross', 'blood']):
    present = [c for c in grid[row] if c]
    max_w = max(c[0].width for c in present)
    max_h = max(c[0].height for c in present)
    scale = min(112 / max_w, 82 / max_h)
    strip = Image.new('RGBA', (6 * EW, EH), (0, 0, 0, 0))
    for col, cell in enumerate(grid[row]):
        if not cell:
            continue
        crop = cell[0]
        nw, nh = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
        crop = crop.resize((nw, nh), Image.NEAREST)
        strip.alpha_composite(crop, (col * EW + (EW - nw) // 2, (EH - nh) // 2))
    strip.save(f'{OUT}/assassin-{name}.png', optimize=True)
    report(f'assassin-{name}', strip)

# --- Icons: find the 3 gold frames, crop each, downscale to 32x32.
icon_path = glob.glob('/home/hatch/workspace/imagine_media/*1809febf*.webp')[0]
im = Image.open(icon_path).convert('RGB')
a = np.array(im).astype(int)
gold = (a[:, :, 0] > 150) & (a[:, :, 1] > 90) & (a[:, :, 1] < 210) & (a[:, :, 2] < 90)
boxes = []
for third in range(3):
    x_lo, x_hi = third * im.width // 3, (third + 1) * im.width // 3
    ys, xs = np.where(gold[:, x_lo:x_hi])
    boxes.append((x_lo + int(xs.min()), int(ys.min()), x_lo + int(xs.max()) + 1, int(ys.max()) + 1))
print('icon boxes', boxes)
assert len(boxes) == 3, boxes
for i, box in enumerate(boxes, 1):
    icon = im.crop(box).resize((32, 32), Image.NEAREST)
    icon.save(f'{OUT}/icon-assassin-{i}.png', optimize=True)
    report(f'icon-assassin-{i}', icon.convert('RGBA'))
