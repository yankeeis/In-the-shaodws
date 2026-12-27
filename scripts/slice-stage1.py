from PIL import Image
import numpy as np, os, glob
from scipy import ndimage
OUT='public/assets/stage1'; os.makedirs(OUT,exist_ok=True)
SHEETS={'shoilk':'abda6234','taroth':'91f56130','orume':'c5bd3c50','ilme':'38f2cb29'}
FW,FH,FOOT,OX=112,72,66,48; SCALE=60/217
for name,pat in SHEETS.items():
 srcp=glob.glob(f'/home/hatch/workspace/imagine_media/*{pat}*')[0]
 im=Image.open(srcp).convert('RGB'); a=np.array(im).astype(np.float32)
 r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
 # sample corner bg
 bg=a[5,5]; dist=np.sqrt(((a-bg)**2).sum(2))
 alpha=np.clip((dist-28)/42*255,0,255).astype(np.uint8)
 spill=np.clip(np.minimum(r,b)-g,0,None); edge=(dist<130)&(b>g+18)
 rr=np.where(edge,r-spill*.8,r); bb=np.where(edge,g+(b-g)*.3,b)
 rgba=np.dstack([np.clip(rr,0,255),g,np.clip(bb,0,255),alpha]).astype(np.uint8)
 rgba[:,:,3]=ndimage.grey_erosion(rgba[:,:,3],size=(3,3))
 src=Image.fromarray(rgba,'RGBA'); W,H=im.size
 for row,rn in enumerate(['idle','run','attack']):
  strip=Image.new('RGBA',(6*FW,FH),(0,0,0,0))
  for col in range(6):
   x0,x1=round(col*W/6),round((col+1)*W/6); y0,y1=round(row*H/3),round((row+1)*H/3)
   cell=src.crop((x0,y0,x1,y1)); arr=np.array(cell); lab,n=ndimage.label(arr[:,:,3]>24)
   if n>1:
    sizes=ndimage.sum(np.ones_like(lab),lab,range(1,n+1)); keep=int(np.argmax(sizes))+1
    for i in range(1,n+1):
     if i!=keep: arr[lab==i,3]=0
    cell=Image.fromarray(arr,'RGBA')
   bbox=cell.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()
   crop=cell.crop(bbox); nw,nh=max(1,round(crop.width*SCALE)),max(1,round(crop.height*SCALE))
   crop=crop.resize((nw,nh),Image.LANCZOS)
   cx=(bbox[0]+bbox[2])/2-(x1-x0)/2
   strip.alpha_composite(crop,(round(col*FW+OX+cx*SCALE-nw/2),FOOT-nh))
  strip.save(f'{OUT}/{name}_{rn}.png',optimize=True); print(name,rn,strip.size)
