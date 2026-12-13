"""Build the HUST road and boundary layer from the user's OSM 0.6 export.
Usage: python3 atlas/extract.py /path/to/map.osm  (requires Pillow)
All survey features use the local WGS84 tangent approximation of V04.
"""
import sys, math, json, hashlib
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image,ImageDraw
D=Path(__file__).parent
raw=Path(sys.argv[1]).read_bytes()
root=ET.fromstring(raw)
def tags(e):return {t.get('k'):t.get('v') for t in e.findall('tag')}
def grid(n):
 return [round(1031+(float(n.get('lon'))-114.40805)*95980*.795,2),round(1481+(30.51202-float(n.get('lat')))*110870*.795,2)]
nodes={n.get("id"):grid(n) for n in root.findall('node')}
ways={int(e.get('id')):(tags(e),[nodes[a.get('ref')] for a in e.findall('nd')]) for e in root.findall('way')}
rel=next(r for r in root.findall('relation') if r.get('id')=='10717498')
outer=[int(m.get('ref')) for m in rel if m.get('role')=='outer']
inner=[int(m.get('ref')) for m in rel if m.get('role')=='inner']
def w(i):return ways[abs(i)][1][::1 if i>0 else -1]
def chain(*parts):
 p=[]
 for it in parts:
  q=w(it) if isinstance(it,int) else it
  if p and p[-1]==q[0]:q=q[1:]
  p.extend(q)
 return p
# The display extent is intentionally different from legal university land.
# Include the mountain to the north road, and stop the lake section at the
# shore road rather than extending the canvas all the way around Yujia Lake.
assert all(i in outer for i in [110399859,1528174837,488404067,104128271,104350465,772916022,104350467,772916023,181588380,772916017])
border=chain(110399859,1528174837,488404067,w(98870059)[29:9:-1],
            -235797280,98867844,w(235797268)[:2],
            944515196,w(-772916019)[-6:],-104128271,-104350465,
            772916022,104350467,-772916023,181588380,-772916017)
assert border[0]==border[-1]
W,H=2944,1962
mask=Image.new('L',(W,H))
def fill(img,p,c):ImageDraw.Draw(img).polygon([tuple(t) for t in p],fill=c)
fill(mask,border,1)
def at(p,img=mask):
 x,y=map(round,p);return img.getpixel((x,y)) if 0<=x<W and 0<=y<H else 0
def center(p):return [sum(x)/len(p) for x in zip(*p)]
plan=json.loads((D/'layout.json').read_text())
# The supplied screenshot has a slightly different scale. These control points
# affect screenshot fallbacks only. Native OSM paths remain in their own grid.
def reg(p):return [[round(1031+(x-1031)*1.075),round(1481+(y-1481)*1.079)]for x,y in p]
old=[[reg(r) for r in poly]for poly in plan['buildings']]
owners=Image.new('I',(W,H))
for i,rings in enumerate(old):
 fill(owners,rings[0],i+1)
 for r in rings[1:]:fill(owners,r,0)
from collections import Counter
def hits(p,img):
 a,b=zip(*p);x,y=math.floor(min(a)),math.floor(min(b))
 crop=img.crop((x,y,math.ceil(max(a))+1,math.ceil(max(b))+1))
 region=Image.new('L',crop.size);fill(region,[(u-x,v-y)for u,v in p],1)
 return Counter(i for i,t in zip(crop.getdata(),region.getdata())if t)
fixed={98869006:11,103806199:92,103806950:88,104635265:16,1023153414:3,103806948:164}
used=set(fixed.values());units=[];roads=[];waters=[];highways=[];green=[];signals=[];crossings=[];gates=[]
covered=Image.new('L',(W,H))
for i,(t,p) in ways.items():
 name=t.get('name:zh',t.get('name',''))
 if t.get('building') and p[0]==p[-1] and at(center(p)):
  counts=hits(p,owners);size=sum(counts.values())
  if i not in fixed:
   match=next((k-1 for k,n in counts.most_common() if k and k-1 not in used and n>.38*size),None)
  else:match=fixed[i]
  if match is not None:used.add(match)
  levels=t.get('building:levels','')
  units.append(dict(way=i,original=match,name=name,p=[p[:-1]],levels=int(levels) if levels.isdigit() and 0<int(levels)<61 else None))
  fill(covered,p,1)
 if t.get('natural')=='water' and p[0]==p[-1] and any(map(at,p)):waters.append([p])
 if t.get('landuse') in ('grass','forest','meadow') or t.get('natural')=='wood' or t.get('leisure')=='park':
  if p[0]==p[-1] and any(map(at,p)):green.append([p])
 kind=t.get('highway','')
 if kind or t.get('railway')=='tram':
  if t.get('tunnel')=='yes':continue
  if t.get('area')=='yes' or kind in ('platform','construction','proposed'):continue
  if name in ('珞喻路','珞喻东路','光谷珞喻路通道','光谷大道','光谷大道高架','关山大道','喻家湖路','珞雄路','常青藤路','佳园路') or kind in ('trunk_link','trunk','primary','primary_link') or t.get('railway')=='tram' or (kind in ['footway','path'] and (t.get('crossing') or t.get('footway')=='crossing' or t.get('bridge'))):
   if any(100<x<2830 and 460<y<1900 for x,y in p):
    highways.append(dict(way=i,name=name,kind=kind or 'tram',p=p,lanes=int(t['lanes']) if t.get('lanes','').isdigit() else None,layer=int(t.get('layer','1' if t.get('bridge') else '0'))))
  elif any(map(at,p)) and kind!='motorway_link':
   width={'secondary':9,'tertiary':7,'residential':5,'unclassified':6,'service':4,'cycleway':3,'pedestrian':4}.get(kind,2)
   roads.append([width,*[round(x) for pt in p for x in pt]])
for n in root.findall('node'):
 t=tags(n);p=nodes[n.get('id')];x,y=p
 if t.get('barrier') in ['lift_gate','gate','entrance']:gates.append(p)
 if not (360<x<2700 and 1620<y<1820):continue
 if t.get('highway')=='traffic_signals':signals.append(p)
 if t.get('highway')=='crossing':crossings.append(p)
# Retain unambiguous screenshot-only gaps. Never present clipped red-line blocks as surveyed buildings.
for i,p in enumerate(old):
 if i in used or i==584 or not at(center(p[0])):continue  # H585 is within the east track
 stats=hits(p[0],covered)
 if stats[1]<sum(stats.values())*.18 and all(at(q) for q in p[0]):
  units.append(dict(original=i,p=p))
walls=[w(i) for i in outer if ways[i][0].get('barrier') in ('wall','fence')]
data=dict(source=hashlib.sha256(raw).hexdigest(),border=border,walls=walls,enclaves=[w(i) for i in inner],mountain=w(98870059),roads=roads,highways=highways,signals=signals,crossings=crossings,gates=gates,water=waters,green=green,units=units)
(D/'survey.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print({k:len(v)for k,v in data.items()},sum('way'in v for v in units),'OSM buildings')
print('border segments',[(p,q)for p,q in zip(border,border[1:])if math.dist(p,q)>245])
