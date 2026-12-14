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
from world.profile import assign
assign(data['units'],json.loads(read("world/facades.json")))
renderer = read('world/renderer.js')
for name in ('generic','library','south','canopy','details'):
    marker = '/* '+name.upper()+' */'
    assert renderer.count(marker)==1
    renderer=renderer.replace(marker,read('world/'+('blocks' if name=='generic' else name)+'.js'))
code='\n'.join(["'use strict';", 'const plan='+js(data)+';',
    'const LIBRARY_BLOCKS='+read('world/library.json')+';', read('world/terrain.js'),read('world/east.js'),
    'const PLANTING='+read('world/planting.json')+';',read('world/trees.js'),read('world/light.js'),
    read('atlas/boulevard.js'),renderer,read('world/camera.js')])
page=read('world/view.html').replace('/* SCRIPT */',code)
(root/'dist').mkdir(exist_ok=True)
(root/'dist'/'index.html').write_text(page,encoding='utf8')
