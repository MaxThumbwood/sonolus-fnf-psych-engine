#!/usr/bin/env python3
"""Build the local AKAGE skin from the original Psych mod and base FNF skin.

Usage: python3 scripts/build-akage-skin.py SOURCE_AKAGE_DIR OUTPUT_DIR
Only publish the generated files where you have the necessary rights.
"""
import gzip,json,math,sys,xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
source=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(parents=True,exist_ok=True)
base=ROOT/'assets/skin'; base_data=json.loads(gzip.decompress((base/'fnf-classic-data.gz').read_bytes()))
atlas=Image.new('RGBA',(4096,4096)); atlas.paste(Image.open(base/'fnf-classic-texture.png').convert('RGBA'),(0,0)); sprites=base_data['sprites'][:]
transform={f'{a}{i}':{f'{a}{i}':1} for i in range(1,5) for a in 'xy'}
slots=[(x*192,y*192) for y in range(21) for x in range(21) if x*192>=1024 or y*192>=1024]
# Reserve the base atlas's full 1024 square, not only existing sprites.
used=set(); fields=[]
def add(name,image):
 x,y=slots[len(fields)]; assert x+192<=4096 and y+192<=4096
 image=ImageOps.contain(image.convert('RGBA'),(188,188),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',(188,188)); tile.alpha_composite(image,((188-image.width)//2,(188-image.height)//2)); atlas.paste(tile,(x+2,y+2))
 sprites.append({'name':'AK_'+name.upper(),'x':x+2,'y':y+2,'w':188,'h':188,'transform':transform})
 fields.append(name); used.add(name)

def frames(stem,prefix,poses,variants=False):
 root=ET.parse(source/'images/characters'/(stem+'.xml')).getroot(); image=Image.open(source/'images/characters'/(stem+'.png')).convert('RGBA')
 selected=[]
 for pose,key,count in poses:
  for i in range(count):
   tag=next(f for f in root if f.attrib['name']==key+f'{i:04d}'); a=tag.attrib
   x,y,w,h=(int(a[k]) for k in ('x','y','width','height')); fx,fy=(-int(a.get(k,'0')) for k in ('frameX','frameY'))
   selected.append((pose,i,image.crop((x,y,x+w,y+h)),fx,fy,w,h))
 l=min(f[3] for f in selected); t=min(f[4] for f in selected); r=max(f[3]+f[5] for f in selected); b=max(f[4]+f[6] for f in selected)
 for pose,i,img,x,y,w,h in selected:
  canvas=Image.new('RGBA',(r-l,b-t)); canvas.alpha_composite(img,(x-l,y-t)); add(f'{prefix}_{pose}_{i}',canvas)
  if variants:
   for suffix,color in [('black',(0,0,0)),('white',(255,255,255))]:
    mask=Image.new('RGBA',canvas.size,(*color,0)); mask.putalpha(canvas.getchannel('A')); add(f'{prefix}_{pose}_{i}_{suffix}',mask)
frames('bef','bf',[(p,'bef '+p,2) for p in ['idle','left','down','up','right']],True)
frames('teteto','teto',[(p,'teteto '+p,2) for p in ['idle','left','down','up','right','altleft','altdown','altup','altright']],True)
frames('mikumiku','miku',[(p,p,14) for p in ['idle','left','down','up','right']])
frames('Chimera','chimera',[('idle','Chimera idle',2)])
for name,color in [('marker',(190,43,68,255)),('white',(255,255,255,255)),('black',(0,0,0,255)),('aqua',(81,199,227,255)),('miku_bg',(36,84,102,255)),('wine',(120,19,1,255))]: add(name,Image.new('RGBA',(192,192),color))
for name in ['ahhh','pearto','dropit','cicada','yu']: add(name,Image.open(source/'images'/(name+'.png')))
for name in ['reed','getdown']:
 im=Image.open(source/'images'/(name+'.png')).convert('RGBA'); root=ET.parse(source/'images'/(name+'.xml')).getroot()
 for i,tag in enumerate(root):
  a=tag.attrib; x,y,w,h=(int(a[k]) for k in ('x','y','width','height')); add(f'{name}_{i}',im.crop((x,y,x+w,y+h)))
chart=json.loads((source/'data/AKAGE/AKAGE.json').read_text())['song']
lyrics=[(t,e[1]) for t,es in chart['events'] for e in es if e[0]=='Lyrics']
title=Image.new('RGBA',(640,220)); title_draw=ImageDraw.Draw(title)
title_font=ImageFont.truetype(str(source/'fonts/NovaMono-Regular.ttf'),160)
title_draw.text((320,110),'AKAGE',font=title_font,anchor='mm',fill=(204,106,117,255))
add('title',title)
font=ImageFont.truetype('/usr/share/fonts/liberation-mono/LiberationMono-Bold.ttf',26)
for i,(_,text) in enumerate(lyrics):
 img=Image.new('RGBA',(640,100)); draw=ImageDraw.Draw(img); draw.text((320,50),text,font=font,anchor='mm',fill='white',stroke_width=2,stroke_fill='black'); add(f'lyric_{i}',img)
base_data.update(width=4096,height=4096,sprites=sprites)
atlas.save(out/'fnf-stage-texture.png',optimize=True); (out/'fnf-stage-data.gz').write_bytes(gzip.compress(json.dumps(base_data,separators=(',',':')).encode(),mtime=0))
fields_file=ROOT/'shared/src/engine/data/akageSprites.ts'
fields_file.write_text('// Names used by the optional AKAGE skin; other skins need not provide them.\nexport const akageSprites = {\n'+''.join(f"    ak_{name}: 'AK_{name.upper()}',\n" for name in fields)+'} as const\n')
print(f'Generated {len(fields)} AKAGE sprites, including {len(lyrics)} lyric cards; atlas has {len(slots)} free slots.')
