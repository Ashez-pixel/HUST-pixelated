// All faces and windows use metre coordinates in the shared depth buffer.
// A bay pitch is deliberately provisional until an exterior photo is available.
const [wLime,wIvory,wCool,wShade,wSmoke,wGlass,wSteel,wRed,wBrick,wFrame,wTeal,wDeep,wGold]=
 colors('e5dfce f7f1de bfc3bc 919994 4b5452 50717a 718a8a a1513e b46951 cdd2c7 55828b 30484d d3ae72');
const wPanes=colors('425762 31454b 5f7a80 35484f 506a71 485456 70878a');
function westHip(ring,z,rise,material){
 const [a,b,c,d]=ring;
 const lerp=(p,q,f,h)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,h];
 const L=Math.hypot(a[0]-b[0],a[1]-b[1]);
 const j=lerp(a,d,.5,z+rise),k=lerp(b,c,.5,z+rise);
 const f=Math.min(.23,5/L),u=lerp(j,k,f,z+rise),v=lerp(j,k,1-f,z+rise);
 const [lit,dim,side,ridge,seam]=colors(material==='blue'?'6095bd 356081 447495 96c6dd 5488af':
  material==='tile'?'bd6750 853e32 995441 ec9a6a a45241':'757989 505460 5c6271 a9abb0 6c707e');
 const base=ring.map(q=>[q[0],q[1],z]);
 const [A,B,C,D]=base;
 face([A,B,v,u],lit,wSmoke);face([D,C,v,u],dim,wSmoke);
 face([A,D,u],side,wSmoke);face([B,C,v],side,wSmoke);
 for(let i=1;i<L/2;i++){
  const t=i*2/L;
  line(lerp(A,B,t,z+.02),lerp(u,v,t,z+rise+.02),seam)
 }
 line(u,v,ridge,2);line(A,B,wIvory);line(D,C,wShade);
 for(const [x,y] of [[A,u],[D,u],[B,v],[C,v]])line(x,y,wSmoke)
}
function drawWest(g){
 const cfg=g.west;
 if(cfg.kind==='tiledDorm'||cfg.kind==='flatDorm')return drawWestDorm(g);
 for(const part of g.parts){
  const {role,ring,top,base,levels:n}=part,dh=(top-base)/(n||1);
  const slope=['gable','blue','tile','brick'].includes(role);
  const dorm=role==='gable'||role==='sand'||role==='blue';
  const courses=role==='bands'||role==='strips'||role==='hall';
  const curtain=['energy','electric','chem','link','column'].includes(role);
  const sign=Math.sign(ring.reduce((s,[x,y],i)=>s+x*ring[(i+1)%ring.length][1]-y*ring[(i+1)%ring.length][0],0));
  for(let i=0;!north&&i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   if(!L)continue;
   const dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,nx=dy*sign,ny=-dx*sign;
   if((west?-nx:nx)+(south?ny:-ny)<=0)continue;
   const front=ny>.76,end=Math.abs(nx)>.78,sun=nx*.94+ny*.58>0;
   const at=(t,h,off=.05)=>[p[0]+dx*t+nx*off,p[1]+dy*t+ny*off,h];
   const panel=(a,b,z,h,c,d=.12)=>face([at(a,z,d),at(b,z,d),at(b,h,d),at(a,h,d)],c);
   const stripe=(z,c,t=1,d=.16)=>line(at(0,z,d),at(L,z,d),c,t);
   const brick=role==='brick'||role==='service';
   const wall=end&&sun&&!brick?(dorm?rgb('c3ad8e'):rgb('c2c2b6')):brick?(sun?wBrick:wRed):dorm?(sun?rgb('d9c59e'):rgb('a18f78')):sun?wLime:wShade;
   const sill=sun?wIvory:wCool;
   const paint=part.section===undefined?wall:sun?rgb('d8c08b'):rgb('aa9976');
   panel(0,L,base,top,paint,0);stripe(top-.54,wShade);stripe(base+.45,wSmoke);
   if(role==='hut'||L<2.4)continue;
   if(role==='stair'){
    panel(L*.28,L*.72,base+.4,top-1.2,wSmoke);
    for(let k=0;k<n;k++){
     const h=base+k*dh;
     panel(L*.32,L*.68,h+.7,h+dh-.22,nightPane(wSteel,k*53+i*13+g.design.seed),.25)
    }
    line(at(L*.51,base+.6,.3),at(L*.51,top-.8,.3),wCool);
    continue
   }
   if(part.section!==undefined){
    const j=part.section;
    if(i===1){
     westSixSouth(g.openings.south[j].rows,at,panel,L,top,g.design.seed+200*j,j);
     continue
    }
    // The short faces between sections are internal below the wing eaves.
    if((i===0&&j!==0)||(i===2&&j!==2))continue
   }
   const rows=part===g.parts[0]?g.openings?.edges?.['0/'+i]:null;
   for(let k=0;k<n;k++){
    const z=base+k*dh,row=rows?.[k];
    const bays=row?.length||Math.max(1,Math.round((L-1)/(cfg.pitch*(end&&dorm?1.48:1))));
    const pitch=(L-1.15)/bays;
    const lo=z+(curtain?.45:role==='hall'?1.12:.81),hi=z+dh-(courses?.36*dh:curtain?.38:.65);
    if(role==='balcony'||role==='service'||role==='column'||role==='chem')stripe(z+dh-.1,sill,1,.26);
    if(role==='strips'&&!row){
     panel(1,L-1,z+dh*.28,z+dh*.69,wDeep);
     for(let t=1.2;t<L-1.7;t+=2.45)panel(t,Math.min(t+2.12,L-1),z+dh*.32,z+dh*.65,nightPane(wGlass,t*71+k*17+i*23));
     continue
    }
    for(let j=0;j<bays;j++){
     const a=.57+j*pitch,b=a+pitch,mid=(a+b)/2;
     const key=i*97+k*43+j*71+g.design.seed,c=nightPane(wPanes[(key+(j*k)%13)%7],key);
     if(row?.[j]==='-')continue;
     if(row?.[j]==='L'){panel(a+.25,b-.25,lo,hi,wSmoke);continue}
     if(row?.[j]==='D'){panel(a,b,z+.05,hi,wDeep);continue}
     if(role==='balcony'){
      panel(a+.18,b-.18,z+.21,hi,wSmoke);
      panel(a+.52,mid,z+.48,hi,c);
      panel(a+.07,b-.07,z+.04,z+1.13,wShade,.59);
      line(at(a,z+1.14,.7),at(b,z+1.14,.7),sill);continue
     }
     const width=role==='energy'?.42:curtain?.77:courses?.77:brick?.68:dorm?.45:.56;
     const l=mid-width*pitch/2,r=mid+width*pitch/2;
     if(curtain&&end&&j%6===0&&!row)continue;
     panel(l,r,lo,hi,curtain&&role!=='energy'?nightPane(k%3?wGlass:wTeal,key):c,.18);
     if(courses){
      if(role==='hall'&&k===n-1)panel(a,b,lo+.48,hi+.12,nightPane(wSteel,key),.2);
      else for(let t=l+2;t<r;t+=2)line(at(t,lo,.32),at(t,hi,.32),wShade);
      line(at(l,lo,.22),at(r,lo,.22),sill)
     }else if(curtain&&role!=='energy'){
      line(at(l,lo,.23),at(r,lo,.23),role==='column'?wSmoke:wCool);
      line(at(a,z,.27),at(a,z+dh,.27),sill)
     }else if(brick){
      line(at(mid,lo,.35),at(mid,hi,.35),wSteel);
      line(at(a,z,.42),at(a,z+dh,.42),wRed,2)
     }else if(role!=='energy'){
      line(at(l,hi,.24),at(r,hi,.24),wSmoke);
      if((j+k)%5!==0)line(at(l,lo-.12,.35),at(r,lo-.12,.35),sill)
     }
    }
   }
   if(front&&base===0&&L>16&&!rows?.[0]){
    const m=L/2;
    if(role==='electric'){
     panel(6,L-6,0,14.9,wRed,.73);panel(7.5,L-7.5,0,13.4,wDeep,.86);
     for(let a=8;a<L-9;a+=2.4){
      panel(a,a+2.1,.6,13.1,nightPane(wGlass,a*27),1);
      line(at(a,1,1.1),at(a,13.3,1.1),wSteel)
     }
     for(const h of [4.3,8.6,13.5])line(at(7.5,h,1.2),at(L-7.5,h,1.2),wSmoke);
     for(let a=m-8;a<m+7;a+=1.75)line(at(a,13.88,1.3),at(a+.7,14.42,1.3),wGold)
    }
    if(role==='column'){
     panel(0,9,.3,top-.8,wRed,.5);
     for(let z=2;z<top-1;z+=dh)panel(.5,8.6,z,z+1.15,wGlass,.62)
    }
    const w=Math.min(L*.23,dorm?2.4:6.4),height=dorm?2.65:3.8;
    panel(m-w,m+w,.08,height,wDeep,1.5);
    for(let a=m-w+.4;a<m+w-.5;a+=1.85)panel(a,Math.min(a+1.48,m+w-.18),.28,height-.58,nightPane(wGlass,a*21),1.62);
    const accent=g.id==='H027'?rgb('4885ac'):brick||role==='shop'||role==='hall'||role==='electric'?wRed:wCool;
    face([at(m-w-.5,height),at(m+w+.5,height),at(m+w+.5,height,3.2),at(m-w-.5,height,3.2)],sill,wShade);
    panel(m-w-.5,m+w+.5,height-.7,height+.1,accent,3.25);
    if(role==='shop'||role==='service'||role==='hall'){
     glow(...at(m,.2,5),26,10,85,51,18,.7);
     glow(...at(m,height-.42,3.4),15,5,60,26,9,height+.8)
    }
    if(role==='shop'||role==='service'||role==='hall')for(let a=m-w+.5;a<m+w;a+=1.4)
     line(at(a,height-.35,3.32),at(a+.6,height-.35,3.32),night?LIT_WHITE:wIvory)
   }
  }
  const roof=role==='hut'?wCool:role==='link'?wSteel:rgb('d3d5d4');
  capRings([ring],top,roof);
  for(let i=0;i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length];
   line([...p,top],[...q,top],wShade,2);
   line([...p,top+.28],[...q,top+.28],wIvory)
  }
  if(slope){
   if(part.section!==undefined){
    const [nw,sw,se,ne]=ring;
    if(part.section===1)westSixRidge(sw,se,ne,nw,top+.36);
    else westHip([sw,se,ne,nw],top+.36,2.9,role)
   }else if(role==='tile'||role==='brick'){
    const [x,y,w,d]=role==='tile'?[-185,56,48,12]:[-193,94,46,16];
    westHip([[x,y+d],[x+w,y+d],[x+w,y],[x,y]].map(v=>westPoint(...v)),top+.36,2.8,role==='brick'?'blue':'tile')
   }else westHip(ring,top+.36,3.2,role)
  }
 }
 function grille(x,y,w,d,z,rise,pitch){
  for(const v of [y,y+d]){
   for(let i=0;i<=w;i+=pitch)line(westPoint(x+i,v,z),westPoint(x+i,v,z+rise),wShade,2);
   line(westPoint(x,v,z+rise),westPoint(x+w,v,z+rise),wIvory,2)
  }
  for(let i=0;i<=w;i+=pitch){
   line(westPoint(x+i,y,z+rise-.46),westPoint(x+i,y+d,z+rise-.46),wSmoke,2);
   line(westPoint(x+i,y,z+rise),westPoint(x+i,y+d,z+rise),wIvory,2)
  }
 }
 if(g.id==='H025'){grille(3,-199,18,14,cfg.h+4.7,3.6,2.25);grille(18,-184,9,11,cfg.h+1.3,1.1,1.8)}
 if(g.id==='H064')grille(-164,212,37,6,cfg.h+3.1,3.7,2.05);
 if(g.id==='H036')grille(-133,-177,6,13,cfg.h+3.1,1.1,2)
}

// West 6, south elevation. Each character is one provisional opening group.
// Night keys use physical section / floor / column, never the camera direction.
function westSixSouth(rows,at,panel,L,top,seed,section){
 const [paint,plinth,base,lintel,frame,shadow,pipe,fan]=
  colors('e9d7a1 d4c391 a59271 f2e7cb 939991 393e41 d8d6c8 777b74');
 const panes=colors('3c5055 475759 546668 364851 58615c 556870');
 const dh=top/rows.length;
 const horizontal=(a,b,z,c,d=.32)=>line(at(a,z,d),at(b,z,d),c);
 panel(0,L,0,top,paint,.09);
 panel(0,L,0,dh,plinth,.11);
 panel(0,L,0,.54,base,.13);
 horizontal(0,L,dh,base);horizontal(0,L,dh+.3,lintel);
 for(const [k,row] of rows.entries()){
  const pitch=(L-.68)/row.length;
  for(let j=0;j<row.length;j++){
   const m=.34+(j+.5)*pitch,z=k*dh,lo=z+.91,hi=z+dh-.75;
   if(row[j]==='-')continue;
   if(row[j]==='v'){
    for(const dx of [-.85,0,.85])panel(m+dx-.24,m+dx+.24,z+1.19,z+2.02,shadow,.28);
    continue
   }
   const key=seed+k*31+j*7,a=m-1.02,b=m+1.02;
   panel(a-.13,b+.13,lo-.1,hi+.14,frame,.15);
   panel(a,b,lo,hi,nightPane(panes[(key+k*j)%panes.length],key),.23);
   horizontal(a,b,hi,shadow);
   horizontal(a,b,hi-.49,frame,.34);
   line(at(m,lo,.34),at(m,hi-.51,.34),frame);
   horizontal(a-.15,b+.15,lo-.09,lintel,.41);
   // Small wall units are visible at intervals, clear of the lower plinth.
   const mirrored=section===0||(section===1&&j<(row.length-1)/2);
   const slot=mirrored?row.length-1-j:j;
   if(k>0&&slot%3===1&&!(section===1&&j*2===row.length-1)){
    const x=mirrored?b+.34:a-1.22;
    panel(x,x+.88,lo-.02,lo+.72,pipe,.56);
    horizontal(x,x+.88,lo-.07,base,.58);
    line(at(x+.35,lo+.33,.67),at(x+.53,lo+.33,.67),fan)
   }
  }
 }
 for(const t of [1/rows[0].length,1-1/rows[0].length]){
  const x=.34+t*(L-.68);
  line(at(x,.2,.44),at(x,top,.44),pipe)
 }
 panel(0,L,top-.48,top,wShade,.63);
 horizontal(0,L,top,wIvory,.72)
}
// The raised central roof ends in a small exposed ochre gable above each wing.
function westSixRidge(sw,se,ne,nw,h){
 const mix=(a,b,t,z)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z];
 const [a,b,c,d]=[sw,se,ne,nw].map(p=>[...p,h]);
 const u=mix(a,d,.5,h+3.85),v=mix(b,c,.5,h+3.85);
 face([a,b,v,u],rgb('727b87'));face([d,c,v,u],rgb('515764'));
 if(!north){
  const [l,r,p]=west?[a,d,u]:[b,c,v];
  face([l,r,p],west?rgb('b29f75'):rgb('ddbb73'));
  line(l,p,wSmoke,2);line(r,p,wSmoke,2)
 }
 for(let j=1;j<33;j++){
  const t=j/33;
  line(mix(a,b,t,h+.04),mix(u,v,t,h+3.89),rgb('66717e'))
 }
 line(a,b,wIvory);line(c,d,wShade);line(u,v,wSmoke,2);line(u,v,wCool)
}
