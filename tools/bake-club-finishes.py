#!/usr/bin/env python3
"""Build portable, photo-derived club tiles with permanently embedded finishes.

No procedural replacement of silhouettes: all pixels originate from the two
existing original club atlases. The same geometry, grooves, highlights,
logos, shaft, and shadow remain. Baked colors do not depend on browser
support for CSS filters applied to SVG image children.
"""
import json, math, sys, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
cfg=json.loads((root/'tools/club-finishes.json').read_text())
src={'equipment':(Image.open(root/'fairway/art/equipment-v117.webp').convert('RGBA'),288,200),
     'fittings':(Image.open(root/'fairway/art/fittings-v119.webp').convert('RGBA'),216,150)}
w,h=216,150
atlas=Image.new('RGBA',(w*8,h*math.ceil(len(cfg)/8)))
# CSS hue rotation matrix and saturation matrix, baked into the original
# clip itself. Cap saturation on newly recolored pixels, preserve alpha.
def finish(tile,degrees,saturation):
    if not degrees and saturation==1: return tile
    a=np.array(tile,dtype=np.float32)
    x=a[:,:,:3]/255
    c,s=math.cos(math.radians(degrees)),math.sin(math.radians(degrees))
    M=np.array([[.213+.787*c-.213*s,.715-.715*c-.715*s,.072-.072*c+.928*s],
                [.213-.213*c+.143*s,.715+.285*c+.140*s,.072-.072*c-.283*s],
                [.213-.213*c-.787*s,.715-.715*c+.715*s,.072+.928*c+.072*s]],dtype=np.float32)
    d=np.einsum('...j,ij->...i',x,M)
    l=np.sum(d*np.array([.213,.715,.072],np.float32),axis=2,keepdims=True)
    d=l+(d-l)*saturation
    # Preserve genuinely neutral metal, white glints and the old studio shadow.
    # Strongly colored pixels follow the finish fully, low-saturation ones barely change.
    chroma=x.max(2)-x.min(2)
    mask=np.clip((chroma-.018)/.14,0,1)
    mask*=np.clip((a[:,:,3]-6)/30,0,1)
    d=x+(d-x)*mask[:,:,None]
    a[:,:,:3]=np.clip(d*255+.5,0,255)
    return Image.fromarray(a.astype('uint8'),'RGBA')

for i,row in enumerate(cfg):
    im,tw,th=src[row['sheet']]
    x=row['col']*tw;y=row['row']*th
    tile=im.crop((x,y,x+tw,y+th))
    tile=finish(tile,row['hue'],row['sat'])
    tile=tile.resize((w,h),Image.Resampling.LANCZOS) if tile.size!=(w,h) else tile
    atlas.paste(tile,((i%8)*w,(i//8)*h))
out=root/'fairway/art/club-finishes-v12121.webp'
atlas.save(out,format="WEBP",quality=92,method=6)
print(out, out.stat().st_size, atlas.size)
