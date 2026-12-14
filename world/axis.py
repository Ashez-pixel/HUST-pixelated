"""Project the original OSM vertices to the same metric frame as the buildings."""
from math import sin,cos
ANGLE = .101
C, S = cos(ANGLE)/.795, sin(ANGLE)/.795

def local(p):
    x, y = p[0]-1031, p[1]-1481
    return (round(C*x + S*y, 3), round(C*y - S*x, 3))

def compile_world(plan):
    units=[]
    for v in plan['units']:
        i=v.get('original')
        profile=plan['profiles'].get(i,{})
        units.append(dict(id=f'H{i+1:03d}' if i is not None else 'W'+str(v['way']),
            name=profile.get('name') or v.get('name',''), way=v.get('way'),
            floors=profile.get('levels') or v.get('levels'),rings=[list(map(local,p)) for p in v['p']]))
    routes=[[p[0],[local(q) for q in zip(p[1::2],p[2::2])]] for p in plan['roads']]
    nodes={p for w,line in routes for p in line}
    print(len(units),'buildings,',len(routes),'paths,',len(nodes),'source vertices,',
          sum(len(line)-1 for w,line in routes),'source links')
    assert len(units)==len({u['id'] for u in units})
    return dict(units=units,routes=routes,highways=plan['highways'],signals=plan['signals'],
        border=list(map(local,plan['border'])),mountain=list(map(local,plan['mountain'])),
        walls=[list(map(local,p)) for p in plan['walls']],gates=list(map(local,plan['gates'])),
        green=[[list(map(local,p)) for p in s] for s in plan['green']],
        water=[[list(map(local,p)) for p in s] for s in plan['water']])
