from PIL import Image
import numpy as np, os
from scipy import ndimage
SRC='/home/hatch/workspace/imagine_media/media-generation-pixel-art-sprite-sheet-the-ass-0-fd7be00e-7756-46c2-b290-06f46dbb2a20.webp'
OUT='/home/hatch/workspace/in-the-shadows/public/assets/assassin-ai/assassin-sheet.png'
im=Image.open(SRC).convert('RGB'); a=np.array(im).astype(np.float32)
r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
# chroma distance to #FF00FF; alpha ramp + despill magenta fringe
dist=np.sqrt((254-r)**2+(g-3)**2+(186-b)**2)
alpha=np.clip((dist-28)/42*255,0,255).astype(np.uint8)
# despill: cap r,b near g where magenta cast on semi/edge pixels
spill=np.clip(np.minimum(r,b)-g,0,None)
edge=(dist<130)&(b>g+18)
rr=np.where(edge, r-spill*0.8, r); bb=np.where(edge, g+(b-g)*0.3, b)
rgba=np.dstack([np.clip(rr,0,255),g,np.clip(bb,0,255),alpha]).astype(np.uint8)
rgba[:,:,3]=ndimage.grey_erosion(rgba[:,:,3],size=(3,3))
src=Image.fromarray(rgba,'RGBA')
W,H=im.size; cols,rows=6,3; FW=FH=256; FOOT=250; SCALE=0.92
sheet=Image.new('RGBA',(cols*FW,rows*FH),(0,0,0,0))
for row in range(rows):
 for col in range(cols):
  x0=round(col*W/cols); x1=round((col+1)*W/cols); y0=round(row*H/rows); y1=round((row+1)*H/rows)
  cell=src.crop((x0,y0,x1,y1))
  arr=np.array(cell); lab,n=ndimage.label(arr[:,:,3]>24)
  if n>1:
    sizes=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)); keep=int(np.argmax(sizes))+1
    arr[lab!=keep,3]=0; cell=Image.fromarray(arr,'RGBA')
  bbox=cell.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
  if not bbox: continue
  crop=cell.crop(bbox)
  nw,nh=round(crop.width*SCALE),round(crop.height*SCALE)
  crop=crop.resize((nw,nh),Image.LANCZOS)
  # preserve horizontal position relative to cell centre; align foot line
  cx=(bbox[0]+bbox[2])/2-(x1-x0)/2
  dx=round(col*FW+FW/2+cx*SCALE-nw/2); dy=row*FH+FOOT-nh
  sheet.alpha_composite(crop,(dx,dy))
  print(row,col,'bbox',bbox,'->',nw,nh,'at',dx-col*FW,dy-row*FH)
sheet.save(OUT,optimize=True)
print(OUT,sheet.size,os.path.getsize(OUT))
