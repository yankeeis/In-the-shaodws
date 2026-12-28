import numpy as np
from PIL import Image
from scipy import ndimage

FRAME = (192, 160)
FOOT = (96, 150)
BODY = 92
SOURCE_BODY = {'idle': 305, 'run': 305, 'attack': 305, 'name': 290, 'wave': 305, 'tired': 305, 'death': 290}

def poses(path):
    rgb = np.asarray(Image.open(path).convert('RGB')).astype(int)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    solid = ~((g > 90) & (g > r * 1.5 + 10) & (g > b * 1.5 + 10))
    height, width = solid.shape
    labels, count = ndimage.label(solid, np.ones((3, 3)))
    cells = [np.zeros((height, width), bool) for _ in range(6)]
    for i, (rows, cols) in enumerate(ndimage.find_objects(labels), 1):
        part = labels[rows, cols] == i
        if part.sum() < 6:
            continue
        cy, cx = ndimage.center_of_mass(part)
        k = min(2, int((cols.start + cx) * 3 // width)) + 3 * min(1, int((rows.start + cy) * 2 // height))
        cells[k][rows, cols] |= part
    spill = np.minimum(g, np.maximum(r, b) + 12)
    clean = np.dstack([r, spill, b]).astype('uint8')
    return clean, cells, width / 3

def anchor(clean, mask):
    ys, xs = np.nonzero(mask & (clean.max(axis=2) < 95))
    return float(np.median(xs))

def main():
    for name, body in SOURCE_BODY.items():
        clean, cells, cell_width = poses(f'reference/gemini/veitar-{name}.png')
        scale = BODY / body
        first = anchor(clean, cells[0])
        sheet = Image.new('RGBA', (FRAME[0] * 6, FRAME[1]))
        for i, mask in enumerate(cells):
            ys, xs = np.nonzero(mask)
            spear_only = name == 'death' and i >= 3
            centre = first + (i % 3) * cell_width if spear_only else anchor(clean, mask)
            left, top, right, bottom = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            alpha = (mask * 255).astype('uint8')
            pose = Image.fromarray(np.dstack([clean * mask[..., None], alpha]).astype('uint8'), 'RGBA').convert('RGBa')
            size = (max(1, round((right - left) * scale)), max(1, round((bottom - top) * scale)))
            small = pose.resize(size, Image.BOX, box=(left, top, right, bottom)).convert('RGBA')
            data = np.array(small)
            data[..., 3] = np.where(data[..., 3] > 110, 255, 0)
            frame = Image.new('RGBA', FRAME)
            frame.paste(Image.fromarray(data), (FOOT[0] - round((centre - left) * scale), FOOT[1] - size[1]))
            sheet.paste(frame, (i * FRAME[0], 0))
        sheet.save(f'public/assets/zones/veitar_{name}.png')
        print(name, sheet.size)

main()
