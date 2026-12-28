import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

source = open('scripts/build-gemini-sprites.py').read().split('for name in sys.argv')[0]
tools = {}
exec(source, tools)

FRAME = (112, 72)
FOOT = 65
STRING = (232, 208, 160, 255)
OUT = 'public/assets/heroes'

sheet = tools['native']('reference/gemini/archer-draw.png')

def cell(x0, x1, y0, y1):
    part = np.zeros_like(sheet)
    part[y0:y1, x0:x1] = sheet[y0:y1, x0:x1]
    return part

def framed(pose, feet_left):
    ys, xs = np.nonzero(pose[..., 3])
    foot = np.nonzero(pose[ys.max() - 3:ys.max() + 1, :, 3])[1].min()
    out = np.zeros((FRAME[1], FRAME[0], 4), 'uint8')
    dx, dy = feet_left - foot, FOOT - ys.max()
    keep = (xs + dx >= 0) & (xs + dx < FRAME[0]) & (ys + dy >= 0) & (ys + dy < FRAME[1])
    out[ys[keep] + dy, xs[keep] + dx] = pose[ys[keep], xs[keep]]
    return out

def is_string(px):
    r, g, b, a = [int(v) for v in px]
    return a > 0 and r > 185 and g > 130 and b > 100

def clean_line(img, start, end, reach=1):
    steps = max(abs(end[0] - start[0]), abs(end[1] - start[1]))
    spots = []
    for i in range(steps + 1):
        x = round(start[0] + (end[0] - start[0]) * i / steps)
        y = round(start[1] + (end[1] - start[1]) * i / steps)
        for ox in range(-reach, reach + 1):
            for oy in range(-reach, reach + 1):
                spots.append((x + ox, y + oy))
    alpha = img[..., 3] > 0
    solid = ndimage.binary_opening(alpha, np.ones((3, 3)))
    for x, y in dict.fromkeys(spots):
        if not alpha[y, x]:
            continue
        if not solid[y, x]:
            img[y, x] = 0
        elif is_string(img[y, x]):
            near = img[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 4)
            near = np.array([p for p in near if p[3] and not is_string(p)])
            if len(near):
                img[y, x] = np.median(near, axis=0).astype('uint8')

def bend(img, x0, grip, amount):
    out = img.copy()
    out[:, x0:] = 0
    for y in range(FRAME[1]):
        away = abs(y - grip)
        shift = 0 if away < 7 else round(amount * ((away - 7) / 18) ** 1.4)
        row = img[y, x0:]
        for i in np.nonzero(row[:, 3])[0]:
            out[y, x0 + i - shift] = row[i]
    return out

def line(img, a, b, c):
    pic = Image.fromarray(img)
    draw = ImageDraw.Draw(pic)
    draw.line([a, b], fill=STRING)
    draw.line([b, c], fill=STRING)
    return np.asarray(pic).copy()

def moved(img, dx=0, dy=0, cut=48):
    out = np.zeros_like(img)
    out[cut:] = img[cut:]
    top = np.roll(img, (dy, dx), (0, 1))
    top[cut + max(dy, 0):] = 0
    mask = top[..., 3] > 0
    out[mask] = top[mask]
    return out

def drawn(pose, amount, lean):
    img = pose.copy()
    top, bottom, upper, lower = (60, 15), (60, 52), (43, 31), (43, 34)
    clean_line(img, upper, top)
    clean_line(img, lower, bottom)
    img = bend(img, 57, 33, amount)
    img = line(img, upper, upper, (top[0] - amount, top[1]))
    img = line(img, lower, lower, (bottom[0] - amount, bottom[1]))
    return moved(img, -lean) if lean else img

def glowing(img, bright):
    out = img.copy()
    tip = out[28:39, 70:]
    ys, xs = np.nonzero(tip[..., 3])
    for y, x in zip(ys, xs):
        tip[y, x] = (255, 244, 190, 255) if bright else (242, 191, 76, 255)
    return out

nock = framed(cell(55, 128, 0, 72), 38)
half_pose = framed(cell(128, 205, 0, 72), 22)
full_pose = framed(cell(50, 128, 72, 144), 22)
let_go = framed(cell(128, 205, 72, 144), 22)
for pose, a, b in ((nock, (64, 20), (61, 58)), (let_go, (60, 16), (60, 52))):
    for y in range(a[1] - 2, b[1] + 3):
        for x in range(58, 67):
            r, g, bl, al = [int(v) for v in pose[y, x]]
            if al and r > 185 and g > 120:
                pose[y, x] = STRING
half = drawn(half_pose, 2, 0)
full = drawn(full_pose, 5, 1)
tense = drawn(full_pose, 6, 1)
strips = {
    'archer_attack': [nock, half, full, tense, full, tense],
    'archer_draw': [nock, half, full, tense, glowing(full, False), glowing(tense, True)],
    'archer_release': [moved(let_go, 1, cut=54), moved(let_go, 1, cut=54), let_go],
}
for name, frames in strips.items():
    out = Image.new('RGBA', (FRAME[0] * len(frames), FRAME[1]))
    for index, frame in enumerate(frames):
        out.paste(Image.fromarray(frame), (index * FRAME[0], 0))
    out.save(f'{OUT}/{name}.png', optimize=True)
