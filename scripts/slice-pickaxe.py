"""Slice the generated pickaxe sprite into public/assets/pickaxe.png.

Source: workspace/imagine_media/media-generation-single-pixel-art-pickaxe-
sprit-0-c334af47-8741-4029-9a21-2deeec9366cb.webp (magenta #FF00FF bg,
pickaxe diagonal, grip bottom-left). Chroma-key + despill, rotate +45 deg
so the handle is vertical with the grip at bottom centre, then downscale
with NEAREST to a 44x44 canvas: one output pixel = one hero sprite pixel.
Game origin is (0.5, 0.92), i.e. the grip.
"""
from PIL import Image, ImageFilter
import numpy as np

SRC = (
    "/home/hatch/workspace/imagine_media/"
    "media-generation-single-pixel-art-pickaxe-sprit-0-"
    "c334af47-8741-4029-9a21-2deeec9366cb.webp"
)
OUT = "public/assets/pickaxe.png"
SIZE = 44

im = np.array(Image.open(SRC).convert("RGB")).astype(int)
r, g, b = im[:, :, 0], im[:, :, 1], im[:, :, 2]
bg = (r > 150) & (g < 120) & (b > 90) & (r - g > 100)
# Despill magenta fringe on kept edge pixels.
fringe = ~bg & (r > 120) & (g < 140) & (b > 90) & (r - g > 50)
im[fringe, 0] = np.minimum(im[fringe, 0], im[fringe, 1] + 50)
im[fringe, 2] = np.minimum(im[fringe, 2], im[fringe, 1] + 35)
rgba = np.dstack([im, np.where(bg, 0, 255)]).astype("uint8")
img = Image.fromarray(rgba)
img.putalpha(img.getchannel("A").filter(ImageFilter.MinFilter(5)))
img = img.crop(img.getbbox())
img = img.rotate(45, resample=Image.NEAREST, expand=True)
img = img.crop(img.getbbox())
# Fit inside 44x44 keeping aspect, NEAREST so pixels stay hard.
scale = min((SIZE - 2) / img.width, (SIZE - 2) / img.height)
img = img.resize(
    (max(1, round(img.width * scale)), max(1, round(img.height * scale))),
    Image.NEAREST,
)
canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
# Grip at bottom centre: bottom row sits at y=42 (origin 0.5, 0.92 -> 40.5).
canvas.alpha_composite(img, ((SIZE - img.width) // 2, SIZE - 2 - img.height))
canvas.save(OUT)
print(OUT, canvas.size, canvas.getbbox())
