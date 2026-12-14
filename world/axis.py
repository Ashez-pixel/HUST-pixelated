"""Orthogonal display coordinates. Never mutate the reference survey."""
from math import sin, cos, floor, ceil
from collections import defaultdict
ANGLE = .101
C, S = cos(ANGLE)/.795, sin(ANGLE)/.795

def local(p):
    x, y = p[0]-1031, p[1]-1481
    return (round(C*x + S*y, 1), round(C*y - S*x, 1))

def straighten(points, edges, limit):
    # A shared node is fitted once across all ways. Bound the total span of
    # each cluster to avoid pulling a whole sloping street through a block.
    result = {q:list(local(q)) for q in points}
    for axis in (0,1):
        parent = {q:q for q in points}
        def root(q):
            while parent[q]!=q:
                parent[q]=parent[parent[q]]
                q=parent[q]
            return q
        groups={q:[v[axis],v[axis],v[axis],1] for q,v in result.items()}
        candidates=[]
        for a,b,w in edges:
            d=abs(result[a][axis]-result[b][axis])
            l=abs(result[a][1-axis]-result[b][1-axis])
            if l and d<l*.47:
                candidates.append((-w,d/l,-l,a,b))
        for _,_,_,a,b in sorted(candidates):
            a,b=root(a),root(b)
            if a==b:continue
            lo,hi,t,n=groups[a]
            k,j,u,m=groups[b]
            if max(hi,j)-min(lo,k)>limit:continue
            parent[b]=a
            groups[a]=[min(lo,k),max(hi,j),t+u,m+n]
        for q in result:
            _,_,t,n=groups[root(q)]
            result[q][axis]=round(t/n,1)
    return result

def footprint(poly):
    ring=list(map(tuple,poly))
    pos=straighten(ring,[(a,b,1) for a,b in zip(ring,ring[1:]+ring[:1])],2.1)
    out=[]
    for r in ring:
        if not out or out[-1]!=pos[r]:out.append(pos[r])
    if len(out)>1 and out[0]==out[-1]:out.pop()
    return out if len(out)>=3 else list(map(local,ring))

def obstacles(units):
    # Scan fill whole rings, including voids. Elbows favour open ground.
    mask=set()
    for u in units:
        rings=u['rings']
        ys=[y for p in rings for x,y in p]
        for y in range(ceil(min(ys)),ceil(max(ys))):
            cuts=sorted(round(x+(y-v)*(z-x)/(t-v)) for p in rings
                for (x,v),(z,t) in zip(p,p[1:]+p[:1]) if (v>y)!=(t>y))
            for a,b in zip(cuts[::2],cuts[1::2]):
                mask.update((x,y) for x in range(a,b))
    return mask

def cell(q):
    return tuple(round(x) for x in q)

def clear(p,blocked):
    for (x,y),(a,b) in zip(p,p[1:]):
        if x==a:
            if any((x,j) in blocked for j in range(min(y,b),max(y,b)+1)):return False
        elif any((i,y) in blocked for i in range(min(x,a),max(x,a)+1)):return False
    return True

def reroute(path,blocked):
    # Keep shared endpoints fixed. Search only links whose orthogonal elbow
    # would cut through a footprint, charging a small penalty per extra bend.
    from heapq import heappop,heappush
    start,end=path[0],path[-1]
    if clear(path,blocked):return path
    queue=[(0,0,start,0)]
    cost={start:0}
    prev={}
    while queue:
        _,g,q,k=heappop(queue)
        if g!=cost[q]:continue
        if q==end:
            result=[q]
            last=0
            while q!=start:
                r,d=prev[q]
                if last and last!=d:result.append(q)
                last=d
                q=r
            return [start]+result[::-1]
        if len(cost)>130000:break
        for d,(dx,dy) in enumerate(((0,1),(0,-1),(1,0),(-1,0)),1):
            a,b=q[0]+dx,q[1]+dy
            other=(a,b)
            if other in blocked:continue
            edge=(a+dy,b+dx) in blocked or (a-dy,b-dx) in blocked
            v=g+1+int(edge)*3+int(k!=0 and d!=k)*7
            if cost.get(other,1e10)<=v:continue
            cost[other]=v
            prev[other]=(q,d)
            heappush(queue,(v+abs(end[0]-a)+abs(end[1]-b),v,other,d))
    raise ValueError(('enclosed road',path))

def compile_world(plan):
    units=[]
    for v in plan['units']:
        i=v.get('original')
        profile=plan['profiles'].get(i,{})
        units.append(dict(id=f'H{i+1:03d}' if i is not None else 'W'+str(v['way']),
            name=profile.get('name') or v.get('name',''), way=v.get('way'),
            floors=profile.get('levels') or v.get('levels'),rings=[footprint(p) for p in v['p']]))
    blocked=obstacles(units)
    paths=[(p[0],list(zip(p[1::2],p[2::2]))) for p in plan['roads']]
    edges=[(a,b,w) for w,path in paths for a,b in zip(path,path[1:])]
    points={p for _,path in paths for p in path}
    pos=straighten(points,edges,7)
    # Fit the two former diagonals around, rather than through, the main square.
    for q,(x,y) in pos.items():
        if abs(x+26)<3 and 177<y<184:pos[q]=[-55,180]
    used=set()
    for q in sorted(pos):
        x,y=cell(pos[q])
        for distance in range(100):
            candidates=[(x+i,y+j) for i in range(-distance,distance+1)
                for j in {distance-abs(i),abs(i)-distance} if (x+i,y+j) not in blocked and (x+i,y+j) not in used]
            if candidates:
                candidate=min(candidates,key=lambda t:((t[0]-pos[q][0])**2+(t[1]-pos[q][1])**2,t))
                used.add(candidate)
                pos[q]=candidate
                break
    assert len(used)==len(points)
    def cost(seg):
        n=0
        for (x,y),(a,b) in zip(seg,seg[1:]):
            l=round(abs(x-a)+abs(y-b))
            for j in range(0,l,2):
                n+=int((round(x+j*(a-x)/l),round(y+j*(b-y)/l)) in blocked)
        return n*35
    def bend(p,q):
        x,y=p
        a,b=q
        if x==a or y==b:return [q]
        if -136<x<-124 and 50<y<60 and a==-55 and b==180:return [[-55,y],q]
        if 14<x<25 and 184<y<194 and 115<a<130 and 65<b<80:return [[55,y],[55,b],q]
        choices=[ [p,[a,y],q],[p,[x,b],q] ]
        mx,my=round((x+a)*.5,1),round((y+b)*.5,1)
        if max(abs(x-a),abs(y-b))>25:
            choices.extend([[p,[mx,y],[mx,b],q],[p,[x,my],[a,my],q]])
        def score(c):
            # Keep long diagonal links near their original corridor.
            d=max(abs((u-x)*(b-y)-(v-y)*(a-x)) for u,v in c)/max(abs(x-a),abs(y-b))
            return cost(c)+d+6*len(c)
        return min(choices,key=score)[1:]
    routes=[]
    segments={}
    for w,path in paths:
        line=[pos[path[0]]]
        for a,b in zip(path,path[1:]):
            if (a,b) not in segments:
                p,q=pos[a],pos[b]
                seg=reroute([p,*map(cell,bend(p,q))],blocked)
                segments[a,b]=seg
                segments[b,a]=seg[::-1]
            line.extend(segments[a,b][1:])
        assert all(x==a or y==b for (x,y),(a,b) in zip(line,line[1:]))
        assert clear(line,blocked)
        routes.append([w,line])
    assert len(units)==len({u['id'] for u in units})
    print(len(units),'buildings,',len(paths),'paths,',len(pos),'source vertices,',len(edges),'source links')
    return dict(units=units,routes=routes,highways=plan['highways'],signals=plan['signals'],
        border=list(map(local,plan['border'])),mountain=list(map(local,plan['mountain'])),
        walls=[list(map(local,p)) for p in plan['walls']],gates=list(map(local,plan['gates'])),
        green=[[list(map(local,p)) for p in s] for s in plan['green']],
        water=[[list(map(local,p)) for p in s] for s in plan['water']])
