"""Pack the original club renders into 8 columns, each tile 288 x 200 pixels."""
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
import sys,json
cfg=json.loads(Path(sys.argv[1]).read_text())
source=Path(sys.argv[2])
atlas=Image.new('RGBA',(8*288,((len(cfg)+7)//8)*200))
for i,m in enumerate(cfg):
 im=Image.open(source/(m['id']+'.png')).convert('RGBA')
 # Close product shot: larger head, deliberately cropped shaft, unchanged proportions.
 if m['family']=='hybrid':
  crop=im.crop((24,36,264,177)).resize((288,169),Image.Resampling.LANCZOS)
  y=8
 else:
  crop=im.crop((0,27,288,190))
  y=17
 img=Image.new('RGBA',(288,200));img.alpha_composite(crop,(0,y))
 alpha=Image.new('L',img.size);sh=ImageDraw.Draw(alpha)
 sh.ellipse((34,157,241,177),fill=44);alpha=alpha.filter(ImageFilter.GaussianBlur(9))
 shadow=Image.new('RGBA',img.size,(22,40,51,0));shadow.putalpha(alpha);shadow.alpha_composite(img)
 atlas.paste(shadow,((i%8)*288,(i//8)*200))
atlas.save(sys.argv[3],quality=88,method=6)
