"""Slice approved Shoketh sheets (Kethilk/Oruilk/Kethum) into game strips.

Chroma-key the #FF00FF background, despill magenta edges, erode 1px,
extract each of the 6x3 frames by connected components (frames may cross
cell borders slightly), scale NEAREST to true pixel height, align feet
to FOOT and body centre to OX. Output: public/assets/stage1/<name>_<row>.png
with 112x96 frames, origin (48, 90).
"""
from PIL import Image
import numpy as np, os, glob
from scipy import ndimage

OUT = 'public/assets/stage1'
os.makedirs(OUT, exist_ok=True)
# name -> (source glob fragment, target idle height in hero pixels; hero = 57)
SHEETS = {
    'kethilk': ('c9f6c156', 35),
    'oruilk': ('2e8679c4', 28),
    'kethum': ('4fe88a12', 40),
}
FW, FH, FOOT, OX = 112, 96, 90, 48

for name, (pat, target_h) in SHEETS.items():
    srcp = glob.glob(f'/home/hatch/workspace/imagine_media/*{pat}*')[0]
    im = Image.open(srcp).convert('RGB')
    a = np.array(im).astype(np.float32)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    bg = a[5, 5]
    dist = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((dist - 30) / 45 * 255, 0, 255).astype(np.uint8)
    # despill: pull magenta fringe toward green channel
    spill = np.clip(np.minimum(r, b) - g, 0, None)
    edge = (dist < 150) & (b > g + 15)
    rr = np.where(edge, r - spill * 0.85, r)
    bb = np.where(edge, g + (b - g) * 0.25, b)
    # kill remaining magenta fringe (r and b both far above g)
    fringe = (rr > g + 28) & (bb > g + 28)
    rr = np.where(fringe, np.maximum(g, bb * 0.72), rr)
    rgba = np.dstack([np.clip(rr, 0, 255), g, np.clip(bb, 0, 255), alpha]).astype(np.uint8)
    rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
    rgba[rgba[:, :, 3] < 24, 3] = 0

    H, W = alpha.shape
    lab, n = ndimage.label(rgba[:, :, 3] > 24)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    centres = ndimage.center_of_mass(rgba[:, :, 3] > 24, lab, range(1, n + 1))

    # assign components to 6x3 cells by centroid; a component spanning
    # several columns (touching frames) is split at the column boundary
    masks = {(row, col): np.zeros(alpha.shape, bool) for row in range(3) for col in range(6)}
    objects = ndimage.find_objects(lab)
    for i in range(1, n + 1):
        if sizes[i - 1] < 120:
            continue
        cy, cx = centres[i - 1]
        row = min(2, int(cy / (H / 3)))
        sl = objects[i - 1]
        cols = range(min(5, int(sl[1].start / (W / 6))), min(5, int((sl[1].stop - 1) / (W / 6))) + 1)
        comp = lab == i
        if len(list(cols)) <= 1 or sizes[i - 1] < 40000:
            masks[(row, min(5, int(cx / (W / 6))))] |= comp
        else:
            for col in cols:
                x0, x1 = round(col * W / 6), round((col + 1) * W / 6)
                part = np.zeros_like(comp)
                part[:, x0:x1] = comp[:, x0:x1]
                masks[(row, col)] |= part

    def cell_image(row, col):
        keep = masks[(row, col)]
        arr = rgba.copy()
        arr[~keep, 3] = 0
        ys, xs = np.where(keep)
        box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        return Image.fromarray(arr[box[1]:box[3], box[0]:box[2]], 'RGBA'), box

    idle_heights = [cell_image(0, c)[0].height for c in range(6)]
    scale = target_h / float(np.median(idle_heights))
    print(name, 'idle heights', idle_heights, 'scale', round(scale, 4))

    for row, rn in enumerate(['idle', 'run', 'attack']):
        strip = Image.new('RGBA', (6 * FW, FH), (0, 0, 0, 0))
        for col in range(6):
            crop, box = cell_image(row, col)
            nw = max(1, round(crop.width * scale))
            nh = max(1, round(crop.height * scale))
            crop = crop.resize((nw, nh), Image.NEAREST)
            # preserve horizontal offset from cell centre (lunges reach forward)
            cx = (box[0] + box[2]) / 2 - (col + 0.5) * W / 6
            x = round(col * FW + OX + cx * scale - nw / 2)
            x = max(col * FW, min(col * FW + FW - nw, x))
            strip.alpha_composite(crop, (x, FOOT - nh))
        strip.save(f'{OUT}/{name}_{rn}.png', optimize=True)
        print(name, rn, strip.size)
