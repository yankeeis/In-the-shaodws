"""Build clean, native-size skill FX from the generated strips.

Why: the old strips kept label text ("ARROW", "ME", "PACT"), halves of the
neighbouring frame and a different anchor in every frame, and were then shrunk
in the engine to 0.17-0.45, which turned them into noise. Everything here is
written at the size it is drawn in game (scale 1) with one shared anchor.

Run from the repo root: python3 scripts/build-skill-fx.py
Reads public/assets/skills, writes public/assets/fx (and repairs neighbour
fragments in the hero cast strips, idempotently).
"""
from __future__ import annotations

import os

import numpy as np
from PIL import Image
from scipy import ndimage

SRC = 'public/assets/skills'
OUT = 'public/assets/fx'
FW, FH = 128, 96
os.makedirs(OUT, exist_ok=True)


def frame(name: str, i: int) -> np.ndarray:
    im = Image.open(f'{SRC}/{name}.png').convert('RGBA')
    a = np.array(im.crop((i * FW, 0, (i + 1) * FW, FH)))
    a[a[:, :, 3] < 90] = 0
    a[a[:, :, 3] > 0, 3] = 255
    return a


def components(a: np.ndarray):
    lab, n = ndimage.label(a[:, :, 3] > 0, structure=np.ones((3, 3)))
    return lab, n, ndimage.find_objects(lab)


def box(a: np.ndarray, x0: int, x1: int, y0: int = 0, y1: int = FH) -> np.ndarray:
    out = np.zeros_like(a)
    out[y0:y1, x0:x1] = a[y0:y1, x0:x1]
    return out


def main_blob(a: np.ndarray, reach: int = 10) -> np.ndarray:
    """Biggest component plus sparks that stay within `reach` px of it."""
    lab, n, _ = components(a)
    if n == 0:
        return a
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    core = lab == (int(np.argmax(sizes)) + 1)
    near = ndimage.binary_dilation(core, iterations=reach)
    keep = np.isin(lab, np.unique(lab[near & (lab > 0)]))
    out = a.copy()
    out[~keep] = 0
    return out


def despill(a: np.ndarray) -> np.ndarray:
    """Remove the olive chroma-key fringe from fire/smoke frames."""
    a = a.copy()
    r, g, b = (a[:, :, k].astype(int) for k in range(3))
    green = (g > r - 8) & (g > b + 12)
    a[green, 1] = np.minimum(g, (r * 0.62 + b * 0.38).astype(int))[green].astype(np.uint8)
    return a


def bbox(a: np.ndarray):
    ys, xs = np.nonzero(a[:, :, 3])
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def shrink(a: np.ndarray, k: float) -> np.ndarray:
    """Area-average downscale with a hard alpha edge: keeps shapes readable."""
    x0, y0, x1, y1 = bbox(a)
    c = a[y0:y1, x0:x1].astype(np.float32)
    al = c[:, :, 3:4] / 255
    w, h = max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))
    pre = [np.array(Image.fromarray(c[:, :, i] * al[:, :, 0]).resize((w, h), Image.BOX)) for i in range(3)]
    al2 = np.array(Image.fromarray(al[:, :, 0]).resize((w, h), Image.BOX))
    rgb = np.stack(pre, 2) / np.maximum(al2[:, :, None], 1e-3)
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, :3] = np.clip(np.round(rgb / 12) * 12, 0, 255)
    out[:, :, 3] = np.where(al2 > 0.42, 255, 0)
    out[out[:, :, 3] == 0] = 0
    return out


def strip(name: str, frames: list[np.ndarray], w: int, h: int, anchor: str) -> None:
    """Paste frames on a w*h grid sharing one anchor: centre, bottom, right."""
    sheet = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames):
        im = Image.fromarray(f)
        if im.width > w or im.height > h:
            raise ValueError(f'{name}[{i}] {im.size} does not fit {w}x{h}')
        x = w - im.width if anchor == 'right' else (w - im.width) // 2
        y = h - im.height if anchor == 'bottom' else (h - im.height) // 2
        sheet.paste(im, (i * w + x, y))
    sheet.save(f'{OUT}/{name}.png')
    print(f'{name}: {len(frames)} x {w}x{h}')


def symmetric(a: np.ndarray) -> np.ndarray:
    """Frames sliced through on the right: rebuild that side from the left."""
    x0, y0, x1, y1 = bbox(a)
    c = a[y0:y1, x0:x1]
    half = c[:, :(c.shape[1] + 1) // 2]
    return np.concatenate([half, half[:, ::-1]], 1)


def hue_blue(a: np.ndarray) -> np.ndarray:
    """Fire ramp -> blue ramp (white core kept): the mage's own flame."""
    out = a.copy()
    lum = (a[:, :, :3] @ np.array([0.45, 0.45, 0.1])) / 255
    stops = np.array([0, 0.25, 0.5, 0.75, 1.0])
    ramp = np.array([[26, 20, 74], [58, 62, 190], [64, 150, 240], [150, 224, 255], [240, 252, 255]], float)
    for k in range(3):
        out[:, :, k] = np.interp(lum, stops, ramp[:, k]).astype(np.uint8)
    out[a[:, :, 3] == 0] = 0
    return out


def pixels(rows: list[str], pal: dict[str, str]) -> np.ndarray:
    out = np.zeros((len(rows), max(map(len, rows)), 4), np.uint8)
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in pal:
                v = pal[ch]
                out[y, x] = (int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16), 255)
    return out


strip('slash', [shrink(main_blob(frame('assassin-slash', i), 14), 0.72) for i in range(5)], 72, 64, 'centre')
strip('cross', [shrink(frame('assassin-cross', i), 0.8) for i in range(6)], 72, 68, 'centre')
strip('blood', [shrink(frame('assassin-blood', i), 0.58) for i in range(6)], 56, 50, 'centre')
strip('smoke', [shrink(frame('assassin-smoke', i), 0.72) for i in range(6)], 74, 60, 'bottom')
DAGGER = {'o': '1a0d14', 'h': '8a1f2b', 'r': 'd8414f', 'g': '6e6a80', 'b': 'c9d3e6', 'w': 'ffffff', 's': '8c96b4'}
strip('dagger', [pixels([
    '.....oo............',
    '.....og............',
    'oooooogbbbbbbbbbo..',
    'ohrhrhgwwwwwwwwwwwo',
    'ooooooossssssssso..',
    '.....og............',
    '.....oo............'], DAGGER)], 19, 7, 'centre')

WOOD = {'f': 'd9f2c4', 'F': '7fae6a', 'w': '8a5a36', 't': 'f4f7ff', 'T': 'aab4c8'}
ARROW = ['f..............T..', 'Ff.............tT.', '.wwwwwwwwwwwwwwttt', 'Ff.............tT.', 'f..............T..']
strip('arrow', [pixels(ARROW, WOOD)], 18, 5, 'centre')
strip('arrow-gold', [pixels(ARROW, {**WOOD, 'w': 'f2bf4c', 'f': 'fff3c8', 'F': 'd89a2a', 't': 'fffbe6', 'T': 'ffd76a'})], 18, 5, 'centre')
falling = np.zeros((34, 14, 4), np.uint8)
for y in range(3, 31):
    x = 3 + round((y - 3) * 0.255)
    falling[y, x:x + 2] = (0xB0, 0x74, 0x48, 255)
for y, half in ((26, 3), (27, 3), (28, 2), (29, 2), (30, 1), (31, 1), (32, 0)):
    x = 3 + round((y - 3) * 0.255)
    falling[y, max(0, x - half):x + half + 1] = (0xF4, 0xF7, 0xFF, 255)
for y in range(0, 9, 2):
    x = 3 + round(max(0, y - 3) * 0.255)
    falling[y, max(0, x - 2):x + 4] = (0xBF, 0xFF, 0x9A, 255)
strip('arrow-fall', [falling], 14, 34, 'centre')
FIRE = {**WOOD, 'y': 'fff3a8', 'O': 'ffa63d', 'R': 'e8501f'}
strip('arrow-fire', [
    pixels(['............R.O...', 'f..........ROOyO..', 'Ff........ROyyyyO.', '.wwwwwwwwwOyyyyttt', 'Ff........ROyyyyO.', 'f..........ROOyO..', '.............R....'], FIRE),
    pixels(['...........O......', 'f.........R.OOyO..', 'Ff.......ROOyyyyO.', '.wwwwwwwwwOyyyyttt', 'Ff.......R.OyyyyO.', 'f...........OOyO..', '...........R.O....'], FIRE),
    pixels(['..............R...', 'f...........OOyO..', 'Ff.......R.OyyyyO.', '.wwwwwwwwwOyyyyttt', 'Ff.......ROOyyyyO.', 'f.........R.OOyO..', '...........O......'], FIRE)], 18, 7, 'centre')
strip('pierce', [shrink(main_blob(box(frame('archer-pierce', i), 0, FW), 6), 0.5) for i in (1, 2, 1)], 60, 20, 'right')
boom = frame('archer-explosion', 2)
boom = main_blob(box(boom, 28, 100), 3)
ashes = despill(frame('archer-explosion', 5))
fire = [despill(main_blob(frame('mage-explosion', i), 8)) for i in range(5)]
fire[3], fire[4] = symmetric(fire[3]), symmetric(fire[4])
strip('boom', [shrink(fire[0], 1.0), shrink(boom, 1.0), shrink(fire[2], 1.12), shrink(fire[3], 1.12),
               shrink(fire[4], 1.05), shrink(ashes, 1.35)], 128, 100, 'centre')

ball = [main_blob(box(frame('mage-ball', i), 0, FW), 5) for i in (1, 2, 3, 2)]
strip('fireball', [shrink(b, 0.46) for b in ball], 52, 40, 'right')
strip('bolt', [shrink(hue_blue(b), 0.27) for b in ball], 32, 24, 'right')
strip('firepop', [shrink(f, 1.0) for f in fire[:4]] + [shrink(fire[4], 0.95), shrink(ashes, 1.15)], 112, 90, 'centre')
strip('boltpop', [shrink(hue_blue(f), 0.42) for f in fire[:4]], 46, 40, 'centre')
fan = frame('mage-frost', 3)
fan = box(fan, 0, FW, 0, 50)


def rise(sprite: np.ndarray, share: float) -> np.ndarray:
    return sprite[:max(3, int(sprite.shape[0] * share))]


for tag, art in (('ice-a', shrink(fan, 0.62)), ('ice-b', shrink(fan, 0.95))):
    dust = art.copy()
    rng = np.random.default_rng(7)
    dust[rng.random(dust.shape[:2]) < 0.62] = 0
    strip(tag, [rise(art, 0.4), rise(art, 0.8), art, art, art, dust], 88, 48, 'bottom')
strip('iceblock', [shrink(main_blob(frame('mage-block', i), 4), 0.74) for i in (2, 3, 4)] + [shrink(frame('mage-block', 5), 0.9)], 88, 76, 'bottom')
strip('star', [shrink(main_blob(frame('mage-star', i), 4), 1.0) for i in (1, 2, 3)], 104, 88, 'centre')
burst = [main_blob(box(frame('mage-impact', i), 56 if i == 0 else 0, FW), 16) for i in range(6)]
strip('impact', [shrink(b, 1.2) for b in burst], 148, 108, 'bottom')

sparks = []
for step in range(5):
    s = np.zeros((36, 36, 4), np.uint8)
    for k in range(8):
        ang = k * np.pi / 4 + 0.2
        long = 1.0 if k % 2 == 0 else 0.62
        r0, r1 = [0, 2, 6, 10, 13][step], [6, 11, 15, 17, 17][step] * long
        for r in np.arange(r0, r1, 0.5):
            x, y = int(18 + np.cos(ang) * r), int(18 + np.sin(ang) * r)
            s[y, x] = (255, 255, 255, 255)
            if step < 3 and k % 2 == 0:
                s[y, min(35, x + 1)] = (255, 236, 190, 255)
    sparks.append(s)
sheet = Image.new('RGBA', (36 * 5, 36))
for i, s in enumerate(sparks):
    sheet.paste(Image.fromarray(s), (i * 36, 0))
sheet.save(f'{OUT}/spark.png')

rune = Image.new('RGBA', (230 * 2, 30))
for f in range(2):
    a = np.zeros((30, 230, 4), np.uint8)
    for t in np.arange(0, 2 * np.pi, 0.004):
        for rx, ry, col, gap in ((112, 12.5, (201, 160, 255), 0), (86, 9, (120, 90, 230), 1)):
            if gap and int(t * 12 + f) % 3 == 0:
                continue
            a[int(15 + np.sin(t) * ry), int(115 + np.cos(t) * rx)] = (*col, 255)
    pts = [(115 + np.cos(k * 4 * np.pi / 5 + f * 0.3) * 84, 15 + np.sin(k * 4 * np.pi / 5 + f * 0.3) * 8.5) for k in range(6)]
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        for t in np.arange(0, 1, 0.004):
            a[int(ay + (by - ay) * t), int(ax + (bx - ax) * t)] = (255, 243, 200, 255)
    rune.paste(Image.fromarray(a), (230 * f, 0))
rune.save(f'{OUT}/rune.png')

PIP = {'o': '17100c', 'r': 'e02a3c', 'R': 'ff8a8f', 'g': '4fe08a', 'G': 'd8ffe2', 'b': '5ab4ff', 'B': 'e8f7ff'}
strip('pip-assassin', [pixels(['....o....', '...oro...', '...oro...', '..orrro..', '.orRrrro.', '.orRrrro.', '.orrrrro.', '..orrro..', '...ooo...'], PIP)], 9, 9, 'centre')
strip('pip-archer', [pixels(['...ooo...', '..ogggo..', '.og.o.go.', 'og.oGo.go', 'ogoGGGogo', 'og.oGo.go', '.og.o.go.', '..ogggo..', '...ooo...'], PIP)], 9, 9, 'centre')
strip('pip-mage', [pixels(['...oBo...', '.o.oBo.o.', 'obooBoobo', '.oobBboo.', 'oBBBBBBBo', '.oobBboo.', 'obooBoobo', '.o.oBo.o.', '...oBo...'], PIP)], 9, 9, 'centre')



def repair(path: str, fw: int, cut) -> None:
    im = np.array(Image.open(path).convert('RGBA'))
    before = int((im[:, :, 3] > 0).sum())
    for i in range(im.shape[1] // fw):
        cell = im[:, i * fw:(i + 1) * fw]
        cell[cut(cell)] = 0
    Image.fromarray(im).save(path)
    print(f'{os.path.basename(path)}: removed {before - int((im[:, :, 3] > 0).sum())} px')


def fire_behind(c: np.ndarray) -> np.ndarray:
    xs = np.arange(c.shape[1])[None, :]
    r, g, b = (c[:, :, k].astype(int) for k in range(3))
    hot = (r > 170) & (g > 60) & (r - b > 95) & (c[:, :, 3] > 0) & (xs < 44)
    return ndimage.binary_dilation(hot, iterations=1) & (xs < 41)


def stray(left: int, right: int):
    def cut(c: np.ndarray) -> np.ndarray:
        lab, n = ndimage.label(c[:, :, 3] > 20, structure=np.ones((3, 3)))
        out = np.zeros(lab.shape, bool)
        if n == 0:
            return out
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        hero = int(np.argmax(sizes)) + 1
        for i, s in enumerate(ndimage.find_objects(lab), 1):
            if i != hero and (s[1].stop <= left or s[1].start >= right):
                out |= lab == i
        return out
    return cut


def blue_behind(c: np.ndarray) -> np.ndarray:
    xs = np.arange(c.shape[1])[None, :]
    r, g, b = (c[:, :, k].astype(int) for k in range(3))
    return (b > 150) & (g > 90) & (g > r) & (c[:, :, 3] > 0) & (xs < 34)


repair(f'{SRC}/explosive-arrow.png', 192, fire_behind)
repair(f'{SRC}/explosive-arrow.png', 192, stray(44, 192))
repair(f'{SRC}/shadow-dash.png', 192, stray(46, 192))
repair(f'{SRC}/frost-ring.png', 192, lambda c: stray(30, 192)(c) | ((np.arange(192)[None, :] > 82) & (np.arange(112)[:, None] > 66) & (c[:, :, 2].astype(int) < 150) & (c[:, :, 0].astype(int) + 8 > c[:, :, 1].astype(int)) & (c[:, :, 3] > 0)))
repair('public/assets/heroes/mage_attack.png', 112, lambda c: stray(32, 112)(c) | blue_behind(c))


RIM = np.array([0x7C, 0x6A, 0x9C, 255], np.uint8)
DARK_MOBS = {'stage1/shoilk': 112, 'stage1/kethzi': 112, 'zones/nashzi': 112, 'zones/shonash': 112,
             'zones/nashgra': 112, 'zones/shotar': 112, 'zones/tarnash': 112}
for mob, fw in DARK_MOBS.items():
    for row in ('idle', 'run', 'attack'):
        path = f'public/assets/{mob}_{row}.png'
        im = np.array(Image.open(path).convert('RGBA'))
        if (im == RIM).all(2).any():
            continue
        for i in range(im.shape[1] // fw):
            cell = im[:, i * fw:(i + 1) * fw]
            solid = cell[:, :, 3] > 90
            cell[ndimage.binary_dilation(solid) & ~solid] = RIM
        Image.fromarray(im).save(path)
