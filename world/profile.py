"""Replayable provisional elevations. Cardinal wall overrides live outside geometry."""
from hashlib import sha1
from math import hypot
import re

def assign(units,overrides):
    assert set(overrides)<=set(u['id'] for u in units)
    for u in units:
        name=u['name']
        p=u['rings'][0]
        x,y=zip(*p)
        a,b=sorted((max(x)-min(x),max(y)-min(y)))
        key=int(sha1(u['id'].encode()).hexdigest()[:7],16)
        def has(pattern):return re.search(pattern,name)
        if has('食堂|餐厅|餐饮'):kind='food'
        elif has('公寓|舍$|韵苑.*栋|宿舍'):kind='dorm'
        elif has('单元|喻园[0-9]|高层小区|^C[0-9]+栋'):kind='home'
        elif has('车棚|水池|配电|变电|仓库|门卫|泵房') or b<12:kind='utility'
        elif has('实验|车间|动力|机械|制造|工程实训|厂房|印刷'):kind='lab'
        elif has('科技|中心|电气|信息|互联网|科学'):kind='tech'
        elif has('报告厅|礼堂|体育馆'):kind='hall'
        elif has('学院|教学|楼|系|办公'):kind='faculty'
        elif not name and a<22 and b>37 and min(y)<-400:kind='residential'
        elif not name and a>42:kind='hall'
        elif a<10:kind='utility'
        else:kind='standard'
        override=overrides.get(u['id'],{})
        kind=override.get('kind',kind)
        levels=u['floors'] or override.get('levels') or dict(utility=1,food=2,lab=3,home=6,dorm=6,hall=2,residential=5,tech=6).get(kind,3+key%4)
        style=override.get('style',dict(utility=5,food=0,home=1,dorm=0,residential=1,tech=6,lab=5,hall=3).get(kind,(key>>2)%6))
        # Outward normals use ring winding in x-east / y-south coordinates.
        area=sum(x*y1-y*x1 for (x,y),(x1,y1) in zip(p,p[1:]+p[:1]))
        candidates=[]
        for j,((x,y),(u1,v1)) in enumerate(zip(p,p[1:]+p[:1])):
            dx,dy=u1-x,v1-y
            nx,ny=(dy,-dx) if area>0 else (-dy,dx)
            face=('E' if nx>0 else 'W') if abs(nx)>abs(ny) else ('S' if ny>0 else 'N')
            candidates.append((hypot(dx,dy)*(1.4 if face=='S' else 1),j,face))
        target=override.get('front')
        _,edge,front=max([c for c in candidates if c[2]==target] or candidates)
        faces={}
        for i,f in enumerate('ESWN'):
            pitch={'lab':5.8,'tech':4.6,'dorm':3.6,'food':4.9,'east9':4.2,'utility':5.2,'home':3.45}.get(kind,3.85)
            fp=dict(pitch=round(pitch+((key>>(i*3))%6-2)*.12,2),balcony=kind in ('dorm','home','residential') and f in 'SE',tone=(key>>(i*4))%5)
            fp.update(override.get('faces',{}).get(f,{}))
            faces[f]=[fp['pitch'],int(fp['balcony']),fp['tone']]
        u['design']=dict(kind=kind,levels=levels,style=style,front=target or front,edge=edge,faces=faces,seed=key%997)

        if 'section' in override:u['design']['section']=override['section']
