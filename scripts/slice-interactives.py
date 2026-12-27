#!/usr/bin/env python3
"""Slice generated interactive-object sheets (4x3, magenta bg) into PNGs."""
from PIL import Image
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
SHEETS = [
 ('media-generation-pixel-art-sprite-sheet-for-a-d-0-f3f6daa0-dec8-4508-868f-3ad23d0b3484.webp',
  ['sluice-closed','sluice-open','mine-lift','bridge-broken','bridge-fixed','crystal-cluster','ore-rock','sap-tree','lantern-branch','house','crate','chest']),
 ('media-generation-pixel-art-sprite-sheet-for-a-d-0-647453c6-1c2b-4e61-a5a8-6233b021efa1.webp',
  ['travel-tablet','name-tablet','boss-gate-locked','boss-gate-open','torch-unlit','torch-lit','bell','bell-clapper','song-part','memory','guardian-sign','secret-door']),
 ('media-generation-pixel-art-sprite-sheet-for-a-d-0-75155c68-75ee-4f67-9616-2084db7ba68c.webp',
  ['campfire','well','grave','notice-board','signpost','lamp-weak','lamp-bright','lift-lever','secret-runes','sluice-wheel','bell-shrine','upside-house']),
]
out = os.path.join(ROOT, 'public/assets/interactives'); os.makedirs(out, exist_ok=True)
for fname, names in SHEETS:
    im = Image.open(os.path.join(ROOT, 'reference/generated-interactives', fname)).convert('RGB')
    W, H = im.size
    for i, name in enumerate(names):
        cell = im.crop((i % 4 * W // 4, i // 4 * H // 3, (i % 4 + 1) * W // 4, (i // 4 + 1) * H // 3)).convert('RGBA')
        px = cell.load()
        for y in range(cell.height):
            for x in range(cell.width):
                r, g, b, _ = px[x, y]
                # magenta key + despill fringe
                if r > 150 and b > 150 and g < 130 and abs(r - b) < 90:
                    px[x, y] = (0, 0, 0, 0)
                elif r > 120 and b > 120 and g < r - 40 and g < b - 40:
                    px[x, y] = (min(r, g + 60), g, min(b, g + 60), 255)
        bbox = cell.getchannel('A').getbbox()
        if bbox: cell = cell.crop(bbox)
        cell.thumbnail((224, 224), Image.LANCZOS)
        cell.save(os.path.join(out, name + '.png'), optimize=True)
        print(name, cell.size)
# contact sheet for Marius
names = [n for _, ns in SHEETS for n in ns]
cols, cell = 6, 150
sheet = Image.new('RGB', (cols * cell, 6 * cell), (24, 18, 34))
for i, n in enumerate(names):
    im = Image.open(os.path.join(out, n + '.png')); im.thumbnail((cell - 12, cell - 12), Image.LANCZOS)
    sheet.paste(im, ((i % cols) * cell + (cell - im.width) // 2, (i // cols) * cell + cell - 6 - im.height), im)
sheet.save(os.path.join(ROOT, 'reference/interactives-sheet.png'))
print('total', len(names))
