import csv, json
from pathlib import Path
root = Path(__file__).resolve().parent
def read(path):
    return (root / path).read_text(encoding='utf8')

# IDs refer to fixed reference contours. Unverified fields are intentionally blank.
reference = json.loads(read('atlas/layout.json'))
plan = json.loads(read('atlas/survey.json'))
plan['buildings'] = reference['buildings']
# Supplemental polygons only. No part of the old red outline is used to clip.
def register(poly):
    return [[[round(1031+(x-1031)*1.075),round(1481+(y-1481)*1.079)] for x,y in ring] for ring in poly]
plan['green'] += [register(p) for p in reference['green']]
plan['water'] += [register(p) for p in reference['water'] if 1850<p[0][0][0]<2240]

plan['profiles'] = {}
with (root / 'atlas/buildings.csv').open(encoding='utf-8-sig', newline='') as f:
    seen = set()
    for row in csv.DictReader(f):
        key = int(row['编号'][1:]) - 1
        assert key not in seen and 0 <= key < len(plan['buildings'])
        seen.add(key)
        profile = {}
        if row['名称'].strip():
            profile['name'] = row['名称'].strip()
        if row['层数']:
            levels = int(row['层数'])
            assert 1 <= levels <= 60
            profile['levels'] = levels
        if profile:
            plan['profiles'][key] = profile
    assert len(seen) == len(plan['buildings'])
from world.axis import compile_world
def js(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
data = compile_world(plan)
# The survey export omits water IDs. Fail closed if its source ring changes.
river = json.loads(read('world/river.json'))
index, = [i for i,g in enumerate(plan['water'])
          if g[0][0] == river['first'] and len(g[0]) == river['vertices']]
data['river'] = dict(index=index, way=river['way'], drop=river['drop'])
# Official campus art gives useful floor and massing cues, not verified
# window schedules. Keep those estimates separate from survey overrides.
west = json.loads(read('world/west.json'))
graduate = json.loads(read('world/graduate.json'))
assert set(west).isdisjoint(graduate)
assert set(west) | set(graduate) <= {u['id'] for u in data['units']}
for unit in data['units']:
    if unit['id'] in graduate:
        record=graduate[unit['id']]
        assert record['way']==unit['way'] and len(record['bays'])==len(unit['rings'][0])
        unit['graduate']=record
        unit['name']='新博士生公寓'+record['letter']+'栋'
    if unit['id'] in west:
        record=west[unit['id']]
        if record['kind']=='tiledDorm':
            ring=unit['rings'][0]
            edge=record['edge']
            assert len(ring)==4 and ring[edge][0]<ring[(edge+1)%4][0]
            assert ring[edge][1]>ring[(edge-1)%4][1] and record['bays']>0
        if record['kind']=='flatDorm':
            assert len(record['bays'])==len(unit['rings'][0])
        unit['west']=record
        if record.get('name') and not unit['name']: unit['name']=record['name']
from world.profile import assign
from world.symmetry import mirror_rows
assign(data['units'],json.loads(read("world/facades.json")))
openings = json.loads(read('world/openings.json'))
assert set(openings) <= {u['id'] for u in data['units']}
for unit in data['units']:
    if 'graduate' in unit:
        unit['design']['levels']=unit['graduate']['levels']
    if 'west' in unit:
        unit['design']['levels']=unit['west']['n']
    if unit['id'] in openings:
        unit['openings'] = openings[unit['id']]
        for face,layout in unit['openings'].items():
            if isinstance(layout,dict) and 'mirror' in layout:
                unit['openings'][face]=[{'rows':r} for r in mirror_rows(layout['mirror'])]
    if unit['id']=='W103495739':
        spec = unit['west']
        assert len(unit['rings'][0])==4 and unit['design']['edge']==1 and unit['design']['front']=='S'
        wing=spec['wing']
        assert 0 < wing['fraction'] < .5 and 0 < wing['levels'] < spec['n']
        segments=unit['openings']['south']
        assert len(segments)==3
        for segment,n in zip(segments,[wing['levels'],spec['n'],wing['levels']]):
            assert len(segment['rows'])==n and all(r and set(r)<=set('wv-') for r in segment['rows'])
    for key,rows in unit.get('openings',{}).get('edges',{}).items():
        # ring / edge identifies a wall even when it is split into returns.
        ring,edge=map(int,key.split('/'))
        assert 0<=ring<len(unit['rings']) and 0<=edge<len(unit['rings'][ring])
        assert len(rows)<=unit['design']['levels']
        assert all(row is None or (row and set(row)<=set('W-DL')) for row in rows)
renderer = read('world/renderer.js')
for name in ('generic','library','south','canopy','details','graduate','west','west-dorms','west-field'):
    marker = '/* '+name.upper()+' */'
    assert renderer.count(marker)==1
    renderer=renderer.replace(marker,read('world/'+('blocks' if name=='generic' else name)+'.js'))
code='\n'.join(["'use strict';", 'const plan='+js(data)+';',
    'const LIBRARY_BLOCKS='+read('world/library.json')+';', read('world/terrain.js'),read('world/east.js'),read('world/west-masses.js'),read('world/graduate-masses.js'),
    'const PLANTING='+read('world/planting.json')+';',read('world/trees.js'),read('world/light.js'),read('world/night.js'),
    read('atlas/boulevard.js'),renderer,read('world/camera.js')])
page=read('world/view.html').replace('/* SCRIPT */',code)
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'index.html').write_text(page,encoding='utf8')
