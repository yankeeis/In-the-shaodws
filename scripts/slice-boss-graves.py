from PIL import Image
import os
src='reference/generated-boss-graves/media-generation-pixel-art-sprite-sheet-exactly-0-b8d4b79e-842d-471b-be58-86dd9c97b4bd.webp'
names=['orunash','gradul','nashvei','shovei']
im=Image.open(src).convert('RGBA'); W,H=im.size
os.makedirs('public/assets/boss-graves',exist_ok=True)
for i,name in enumerate(names):
 cell=im.crop(((i%2)*W//2,(i//2)*H//2,(i%2+1)*W//2,(i//2+1)*H//2))
 px=cell.load()
 for y in range(cell.height):
  for x in range(cell.width):
   r,g,b,a=px[x,y]
   if r>180 and b>180 and g<110: px[x,y]=(0,0,0,0)
 bbox=cell.getbbox(); cell=cell.crop(bbox)
 cell.thumbnail((220,140),Image.NEAREST)
 cell.save(f'public/assets/boss-graves/{name}.png')
 print(name,cell.size)
