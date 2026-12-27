#!/usr/bin/env python3
"""Realign generated idle strips so the character does not drift/jump.

The sliced stage1 idle sheets drift sideways frame by frame (bbox centre
moves ~7px across 6 frames) and then snap back at the loop point, which
reads as flickering in place. Shift each frame by whole pixels so every
frame's bbox centre and feet line match frame 0. Idempotent.
"""
from PIL import Image

STRIPS = [
    "public/assets/stage1/orume_idle.png",
    "public/assets/stage1/ilme_idle.png",
    "public/assets/stage1/taroth_idle.png",
    "public/assets/stage1/shoilk_idle.png",
]
FRAMES = 6

for path in STRIPS:
    im = Image.open(path).convert("RGBA")
    w = im.width // FRAMES
    frames = [im.crop((i * w, 0, (i + 1) * w, im.height)) for i in range(FRAMES)]
    boxes = [f.getchannel("A").getbbox() for f in frames]
    target_cx = (boxes[0][0] + boxes[0][2]) / 2
    target_feet = boxes[0][3]
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    for i, (frame, box) in enumerate(zip(frames, boxes)):
        dx = round(target_cx - (box[0] + box[2]) / 2)
        dy = target_feet - box[3]
        out.alpha_composite(frame, (i * w + dx, dy))
        print(path, i, "shift", dx, dy)
    out.save(path)
