"""Slice generated skill sheets into per-skill strips.

Rows = the class's 3 skills in order, columns = animation frames
(Assassin dagger-fan row has 5 frames; empty cells are dropped).
Chroma-key #FF00FF, despill, erode, NEAREST scale, feet aligned.
Output: public/assets/skills/<kind>.png, frames 192x112, origin (64,104).
"""
from PIL import Image
import numpy as np, os, glob
from scipy import ndimage

OUT = 'public/assets/skills'
os.makedirs(OUT, exist_ok=True)
SHEETS = {
    '4c857d66': (['shadow-dash', 'dagger-fan', 'death-dance'], 64),
    'ee46f103': (['piercing-arrow', 'arrow-rain', 'explosive-arrow'], 64),
    'f4a98516': (['fireball', 'frost-ring', 'starfall'], 88),
}
FW, FH, FOOT, OX = 192, 112, 104, 64

for pat, (kinds, target_h) in SHEETS.items():
    srcp = glob.glob(f'/home/hatch/workspace/imagine_media/*{pat}*')[0]
    im = Image.open(srcp).convert('RGB')
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = a[5, 5]
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 30) / 45 * 255, 0, 255).astype(np.uint8)
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    edge = (dist < 150) & (b > g + 15)
    rr = np.where(edge, r - spill * 0.85, r)
    bb = np.where(edge, g + (b - g) * 0.25, b)
    fringe = (rr > g + 28) & (bb > g + 28)
    rr = np.where(fringe, np.maximum(g, bb * 0.72), rr)
    rgba = np.dstack([np.clip(rr, 0, 255), g, np.clip(bb, 0, 255), alpha]).astype(np.uint8)
    rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
    rgba[rgba[:, :, 3] < 24, 3] = 0

    H, W = alpha.shape
    lab, n = ndimage.label(rgba[:, :, 3] > 24)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    centres = ndimage.center_of_mass(rgba[:, :, 3] > 24, lab, range(1, n + 1))
    masks = {(row, col): np.zeros(alpha.shape, bool) for row in range(3) for col in range(6)}
    objects = ndimage.find_objects(lab)
    for i in range(1, n + 1):
        if sizes[i - 1] < 80:
            continue
        cy, cx = centres[i - 1]
        row = min(2, int(cy / (H / 3)))
        sl = objects[i - 1]
        cols = list(range(min(5, int(sl[1].start / (W / 6))), min(5, int((sl[1].stop - 1) / (W / 6))) + 1))
        comp = lab == i
        if len(cols) <= 1 or sizes[i - 1] < 40000:
            masks[(row, min(5, int(cx / (W / 6))))] |= comp
        else:
            for col in cols:
                x0, x1 = round(col * W / 6), round((col + 1) * W / 6)
                part = np.zeros_like(comp)
                part[:, x0:x1] = comp[:, x0:x1]
                masks[(row, col)] |= part

    def cell_image(row, col):
        keep = masks[(row, col)]
        if not keep.any():
            return None, None
        arr = rgba.copy()
        arr[~keep, 3] = 0
        ys, xs = np.where(keep)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        return Image.fromarray(arr[box[1]:box[3], box[0]:box[2]], 'RGBA'), box

    heights = [c[0].height for c in (cell_image(0, col) for col in range(6)) if c[0]]
    scale = target_h / float(np.median(heights))
    print(pat, 'row0 heights', heights, 'scale', round(scale, 4))

    for row, kind in enumerate(kinds):
        cells = [(col, *cell_image(row, col)) for col in range(6)]
        cells = [(col, crop, box) for col, crop, box in cells if crop is not None]
        strip = Image.new('RGBA', (len(cells) * FW, FH), (0, 0, 0, 0))
        for out_col, (col, crop, box) in enumerate(cells):
            nw = max(1, round(crop.width * scale))
            nh = max(1, round(crop.height * scale))
            crop = crop.resize((nw, nh), Image.NEAREST)
            cx = (box[0] + box[2]) / 2 - (col + 0.5) * W / 6
            x = round(out_col * FW + OX + cx * scale - nw / 2)
            x = max(out_col * FW, min(out_col * FW + FW - nw, x))
            strip.alpha_composite(crop, (x, FOOT - nh))
        strip.save(f'{OUT}/{kind}.png', optimize=True)
        magenta = int(((np.array(strip)[:, :, 0] > 200) & (np.array(strip)[:, :, 1] < 80)
                       & (np.array(strip)[:, :, 2] > 200) & (np.array(strip)[:, :, 3] > 24)).sum())
        print(kind, len(cells), 'frames', strip.size, 'magenta px', magenta)
