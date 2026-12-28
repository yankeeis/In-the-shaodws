import numpy as np
from PIL import Image

BOSSES = ['kethtar', 'orunash', 'dulzigra', 'gradul', 'umgra', 'nashvei', 'oruzi', 'shovei', 'tarren', 'veitar']
CLASSES = ['assassin', 'archer', 'mage']
ICON, FIT, MARGIN = 96, 90, 4

def main():
    sheet = np.asarray(Image.open('reference/gemini/boss-weapons.png').convert('RGB')).astype(int)
    height, width = sheet.shape[:2]
    for index in range(30):
        row, column = divmod(index, 6)
        cell = sheet[row * height // 5 + MARGIN:(row + 1) * height // 5 - MARGIN,
                     column * width // 6 + MARGIN:(column + 1) * width // 6 - MARGIN]
        r, g, b = cell[..., 0], cell[..., 1], cell[..., 2]
        solid = ~((g > 110) & (g > r * 1.45) & (g > b * 1.45))
        clean = np.dstack([r, np.minimum(g, np.maximum(r, b) + 8), b])
        rgba = np.dstack([clean * solid[..., None], solid * 255]).astype('uint8')
        ys, xs = np.nonzero(solid)
        icon = Image.fromarray(rgba, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        scale = FIT / max(icon.size)
        size = (max(1, round(icon.width * scale)), max(1, round(icon.height * scale)))
        small = np.array(icon.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA'))
        small[..., 3] = np.where(small[..., 3] > 100, 255, 0)
        frame = Image.new('RGBA', (ICON, ICON))
        frame.paste(Image.fromarray(small), ((ICON - size[0]) // 2, (ICON - size[1]) // 2))
        frame.save(f'public/assets/item-icons/unique-{BOSSES[index // 3]}-{CLASSES[index % 3]}.png')

main()
