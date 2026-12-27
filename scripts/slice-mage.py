from PIL import Image
import numpy as np, os
from scipy import ndimage
SRC = '/home/hatch/workspace/imagine_media/media-generation-pixel-art-sprite-sheet-mage-sa-0-bbd7b7f6-9c43-46ea-9634-b8b2c78e1bd5.webp'
OUTDIR = '/home/hatch/workspace/in-the-shadows/public/assets/heroes'
im = Image.open(SRC).convert('RGB'); a = np.array(im).astype(np.float32)
r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
dist = np.sqrt((254 - r) ** 2 + (g - 3) ** 2 + (186 - b) ** 2)
alpha = np.clip((dist - 28) / 42 * 255, 0, 255).astype(np.uint8)
spill = np.clip(np.minimum(r, b) - g, 0, None)
edge = (dist < 130) & (b > g + 18)
rr = np.where(edge, r - spill * 0.8, r); bb = np.where(edge, g + (b - g) * 0.3, b)
rgba = np.dstack([np.clip(rr, 0, 255), g, np.clip(bb, 0, 255), alpha]).astype(np.uint8)
rgba[:, :, 3] = ndimage.grey_erosion(rgba[:, :, 3], size=(3, 3))
src = Image.fromarray(rgba, 'RGBA')
W, H = im.size; cols, rows = 6, 3; FW, FH, FOOT, ORIGIN_X = 112, 72, 66, 48
SCALE = 60 / 217
names = ['mage_idle.png', 'mage_run.png', 'mage_attack.png']
for row in range(rows):
    strip = Image.new('RGBA', (cols * FW, FH), (0, 0, 0, 0))
    for col in range(cols):
        x0 = round(col * W / cols); x1 = round((col + 1) * W / cols)
        y0 = round(row * H / rows); y1 = round((row + 1) * H / rows)
        cell = src.crop((x0, y0, x1, y1))
        arr = np.array(cell); lab, n = ndimage.label(arr[:, :, 3] > 24)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
            keep = int(np.argmax(sizes)) + 1
            # keep spell particles near the hero, drop neighbour fragments at cell edges
            ys, xs = np.where(lab == keep)
            cx, cy = xs.mean(), ys.mean()
            for i in range(1, n + 1):
                if i == keep:
                    continue
                ys2, xs2 = np.where(lab == i)
                near = abs(xs2.mean() - cx) < 150 and abs(ys2.mean() - cy) < 130
                at_edge = xs2.min() <= 1 or xs2.max() >= arr.shape[1] - 2
                if not near or at_edge:
                    arr[lab == i, 3] = 0
            cell = Image.fromarray(arr, 'RGBA')
        bbox = cell.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        crop = cell.crop(bbox)
        nw, nh = round(crop.width * SCALE), round(crop.height * SCALE)
        crop = crop.resize((nw, nh), Image.LANCZOS)
        cx = (bbox[0] + bbox[2]) / 2 - (x1 - x0) / 2
        dx = round(col * FW + ORIGIN_X + cx * SCALE - nw / 2); dy = FOOT - nh
        strip.alpha_composite(crop, (dx, dy))
        print(names[row], col, 'bbox', bbox, '->', nw, nh, 'at', dx - col * FW, dy)
    out = os.path.join(OUTDIR, names[row])
    strip.save(out, optimize=True)
    print(out, strip.size, os.path.getsize(out))
