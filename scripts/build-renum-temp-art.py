import os, colorsys
import numpy as np
from PIL import Image, ImageDraw
A = 'public/assets/'

def gradient(im, stops, keep=0.0):
    a = np.asarray(im.convert('RGBA')).astype(float)
    lum = (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11) / 255
    xs = [s[0] for s in stops]
    out = a.copy()
    for c in range(3):
        mapped = np.interp(lum, xs, [s[1][c] for s in stops])
        out[..., c] = mapped * (1 - keep) + a[..., c] * keep
    return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')

FISH = [(0, (16, 20, 18)), (.35, (112, 88, 58)), (.7, (214, 190, 138)), (1, (255, 246, 214))]
SHELL = [(0, (28, 16, 24)), (.3, (150, 78, 84)), (.6, (232, 166, 146)), (1, (255, 240, 220))]
SALT = [(0, (12, 18, 24)), (.3, (58, 84, 92)), (.6, (142, 170, 164)), (1, (236, 246, 232))]
DROWN = [(0, (8, 14, 20)), (.3, (34, 70, 78)), (.6, (104, 148, 138)), (1, (232, 242, 214))]
for row in ('idle', 'run', 'attack'):
    for src, dst, stops, keep in (('umzi', 'umrenzi', FISH, .1), ('dulilk', 'renilk', SHELL, .05), ('umilk', 'saltar', SALT, .15)):
        gradient(Image.open(f'{A}zones/{src}_{row}.png'), stops, keep).save(f'{A}zones/{dst}_{row}.png')
    sheet = gradient(Image.open(f'{A}zones/umtar_{row}.png'), DROWN, .3)
    out = Image.new('RGBA', (192 * 6, 160))
    for i in range(6):
        frame = sheet.crop((i * 112, 0, (i + 1) * 112, 96)).resize((224, 192), 0)
        cell = Image.new('RGBA', (192, 160))
        cell.alpha_composite(frame.crop((16, 30, 208, 190)))
        out.paste(cell, (i * 192, 0))
    out.save(f'{A}zones/tarren_{row}.png')

BACK = [(0, (24, 44, 48)), (.45, (92, 128, 122)), (.75, (176, 200, 176)), (1, (232, 236, 204))]
MID = [(0, (20, 38, 42)), (.4, (62, 94, 94)), (1, (150, 172, 150))]
NEAR = [(0, (14, 26, 30)), (.35, (52, 72, 70)), (.7, (128, 134, 106)), (1, (190, 184, 140))]
for name, stops in (('back', BACK), ('middle', MID), ('near', NEAR)):
    gradient(Image.open(f'{A}bg-rocky-pass/PNG/{name}.png'), stops).save(f'{A}renum/{name}.png')

shell = Image.new('RGBA', (24, 20))
d = ImageDraw.Draw(shell)
d.pieslice((1, 1, 22, 30), 180, 360, fill=(232, 166, 146), outline=(60, 28, 34))
for x in (5, 9, 14, 18):
    d.line((12, 15, x, 3), fill=(168, 92, 92))
d.rectangle((9, 14, 14, 18), fill=(255, 236, 214), outline=(60, 28, 34))
shell.save(f'{A}interactives/sea-shell.png')

def shift(im, degrees, sat=1.0, val=1.0, skin=True):
    a = np.asarray(im.convert('RGBA')).copy()
    hsv = np.asarray(Image.fromarray(a[..., :3]).convert('HSV')).astype(float).copy()
    mask = hsv[..., 1] > (110 if skin else 0)
    hsv[..., 0] = np.where(mask, (hsv[..., 0] + degrees / 360 * 255) % 255, hsv[..., 0])
    hsv[..., 1] = np.where(mask, hsv[..., 1] * sat, hsv[..., 1])
    hsv[..., 2] *= val
    a[..., :3] = np.asarray(Image.fromarray(hsv.clip(0, 255).astype('uint8'), 'HSV').convert('RGB'))
    return Image.fromarray(a, 'RGBA')

for src, dst, deg, sat, val in (('taroth', 'tarkai', 180, .8, 1), ('ilme', 'neira', -40, .9, .95), ('orume', 'duloru', 240, .6, .85), ('ilme', 'umilka', 140, .7, 1.05)):
    shift(Image.open(f'{A}stage1/{src}_idle.png'), deg, sat, val).save(f'{A}stage1/{dst}_idle.png')
