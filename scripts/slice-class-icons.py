#!/usr/bin/env python3
"""Slice generated per-class skill+talent icon sheets (4x3, magenta bg)."""
from PIL import Image
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
SHEETS = {
 'assassin': ('media-generation-pixel-art-rpg-icon-sprite-shee-0-90f3a5a5-9a36-4a67-9f3f-cde578cf37e6.webp',
   ['blood-edge','mist-step','dagger-hand','blood-drink','mist-skin','shadow-arts','execution','vanish','thousand-cuts']),
 'archer': ('media-generation-pixel-art-rpg-icon-sprite-shee-0-e445d8ef-4b32-43c5-b7ad-123da80c7725.webp',
   ['keen-eye-2','wind-feet','snare-hand','long-shot','swift-draw-2','forest-heart-2','deadeye-2','storm-wind','tracker-2']),
 'mage': ('media-generation-pixel-art-rpg-icon-sprite-shee-0-182606d5-5aea-45a0-821c-8d9bd4fc1d86.webp',
   ['ember-power','frost-touch','star-mind','burning-core','ice-armor','arcane-flow','inferno','deep-freeze','sage-heart']),
}
out = os.path.join(ROOT, 'public/assets/skills'); os.makedirs(out, exist_ok=True)
all_names = []
for cls, (fname, talents) in SHEETS.items():
    im = Image.open(os.path.join(ROOT, 'reference/generated-class-icons', fname)).convert('RGB')
    W, H = im.size
    names = [f'icon-{cls}-{i+1}' for i in range(3)] + [f'talent-{cls}-{t}' for t in talents]
    for i, name in enumerate(names):
        cell = im.crop((i % 4 * W // 4, i // 4 * H // 3, (i % 4 + 1) * W // 4, (i // 4 + 1) * H // 3)).convert('RGBA')
        px = cell.load()
        for y in range(cell.height):
            for x in range(cell.width):
                r, g, b, _ = px[x, y]
                if r > 150 and b > 150 and g < 130 and abs(r - b) < 90:
                    px[x, y] = (0, 0, 0, 0)
                elif r > 120 and b > 120 and g < r - 40 and g < b - 40:
                    px[x, y] = (min(r, g + 60), g, min(b, g + 60), 255)
        bbox = cell.getchannel('A').getbbox()
        if bbox: cell = cell.crop(bbox)
        cell.thumbnail((120, 120), Image.LANCZOS)
        canvas = Image.new('RGBA', (128, 128), (0, 0, 0, 0))
        canvas.paste(cell, ((128 - cell.width) // 2, (128 - cell.height) // 2), cell)
        canvas.save(os.path.join(out, name + '.png'), optimize=True)
        all_names.append(name); print(name)
cols, cell = 6, 140
sheet = Image.new('RGB', (cols * cell, 6 * cell), (24, 18, 34))
for i, n in enumerate(all_names):
    im = Image.open(os.path.join(out, n + '.png')); im.thumbnail((cell - 14, cell - 14), Image.LANCZOS)
    sheet.paste(im, ((i % cols) * cell + (cell - im.width) // 2, (i // cols) * cell + (cell - im.height) // 2), im)
sheet.save(os.path.join(ROOT, 'reference/class-icons-sheet.png'))
print('total', len(all_names))
