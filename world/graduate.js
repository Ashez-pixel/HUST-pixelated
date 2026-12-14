// Openings are estimated in OSM edge order. Photo A looks into the court
// from SE (1–5), photo B along the oblique south wall from SW (7–9).
function drawGraduate(g){
 const cfg=g.graduate,{point:P,len}=graduateFrame(g);
 const [cream,cool,rim,ochre,tan,walnut,bronze,shade,vent,metal,glass,sky,red,slate,paving]=
  colors('f6f4ef d3d6dc eeece9 d3a477 b58966 73503b 935337 574135 282f39 515962 28505c 92b8cf b73431 74797c d4cfc4');
 const panes=colors('445263 495e73 688498 334252 384d60 70889f');
 const plate=(x,y,w,d,c,z=.05)=>face([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c);
 // Entry forecourt, including two rows of parked scooters, within the recess.
 plate(18,13,23.8,17.9,paving);
 plate(len,-15,10,28,paving);
 plate(len+2,-15,6,30,slate,.09);
 plate(20,14,20,3,slate,.1);
 if(cfg.letter==='A'){
  for(let j=0;j<12;j++)for(const v of [20,25]){
   if((j+v)%11===0)continue;
   const t=22+j*1.26;
   line(P(t,v,.25),P(t+.45,v+1.8,.32),vent,2);
   line(P(t,v,.8),P(t+.36,v+1.28,.8),[vent,rim,slate,shade,vent][(j+v)%5],2);
   line(P(t+.36,v+1.28,.6),P(t+.46,v+1.56,1.43),vent)
  }
  for(const x of [len+.65,len+9.35]){
   line(P(x,6,.1),P(x,6,5),metal);
   line(P(x,6,5),P(x,6,5.64),night?LIT_LAMP:cream,2);
   glow(...P(x,6,5.5),11,9,102,82,50,6)
  }
 }
 for(const part of g.parts){
  const {ring,base,top}=part,main=part.role==='rooms',floor=(top-.75)/cfg.levels;
  // OSM edge 0 runs along the short wing with the exterior on its right.
  for(let i=0;!north&&i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   const dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,nx=-dy,ny=dx;
   if((west?-nx:nx)+(south?ny:-ny)<=0)continue;
   const sun=nx*.94+ny*.58>0,white=sun?cream:cool;
   const grazing=Math.abs((west?-nx:nx)+(south?ny:-ny))<.54;
   const at=(t,z,d=0)=>[p[0]+t*dx+d*nx,p[1]+t*dy+d*ny,z];
   const panel=(a,b,z,h,c,d=.08)=>face([at(a,z,d),at(b,z,d),at(b,h,d),at(a,h,d)],c);
   const bar=(a,b,z,c,d=.18,w=1)=>line(at(a,z,d),at(b,z,d),c,w);
   const post=(a,z,h,c,d=.15)=>line(at(a,z,d),at(a,h,d),c);
   function ledge(a,b,z,h,d,c){
    panel(a,b,z,h,c,d);
    for(const x of [a,b])face([at(x,z),at(x,z,d),at(x,h,d),at(x,h)],c===bronze?walnut:cool);
    face([at(a,h),at(b,h),at(b,h,d),at(a,h,d)],c===bronze?tan:cream)
   }
   if(!main){
    panel(0,L,base,top,sun?tan:walnut);
    panel(.8,L-.8,base+.45,top-.5,shade,.13);
    for(let x=1;x<L;x+=2.25)post(x,base,top,tan);
    continue
   }
   const n=cfg.bays[i],pitch=L/n,lobby=i===cfg.lobbyEdge,end=i===cfg.endEdge;
   const corner=i===cfg.balconyEdge,oblique=i===cfg.bayEdge;
   const z2=2*floor,z3=3*floor,roof=top-.75;
   panel(0,L,0,top,sun?ochre:tan,0);
   panel(0,L,0,z2,sun?walnut:shade);
   // Bronze lower colonnade and two-storey curtain wall.
   if(lobby){
    panel(.65,L-.65,0,z2-.3,glass,.2);
    for(let j=0;j<12;j++){
     const a=.85+j*(L-1.7)/12,b=a+(L-1.7)/12;
     panel(a,b,.18,z2-.56,night?(j%3?LIT_HALL:LIT_COOL):j%3?glass:metal,.3);
     post(a,0,z2,vent,.43)
    }
    bar(.5,L-.5,3.4,vent,.53);
    ledge(L*.27,L*.73,3.05,4.1,.83,red);
    for(let a=L*.32;a<L*.7;a+=1.1)bar(a,a+.38,3.72,cream,.96);
    glow(...at(L/2,.2,3),34,12,115,78,44,1)
   }else for(let j=0;j<n;j++){
    const a=j*pitch;
    panel(a+.24*pitch,a+.78*pitch,.3,z2-.33,vent,.16);
    bar(a+.24*pitch,a+.78*pitch,floor,bronze,.24);
    panel(a,a+.47,0,z2,tan,.42);
    post(a+.5,0,z2,shade,.47)
   }
   bar(0,L,z2,shade,.6,2);
   bar(0,L,z2+.12,bronze,.66);
   // Thin continuous slab lips and deep reveals between pairs of rooms.
   for(let j=0;j<n;j++){
    const a=j*pitch,b=a+pitch,mid=(a+b)/2;
    const recess=!end&&n>=5&&j>0&&j<n-1&&(oblique?j%3===2:j%4===2);
    const pier=corner&&j===1||cfg.letter==='B'&&i===8&&j===0;
    const turn=cfg.letter==='A'&&i===0&&j===n-1;
    const stair=corner&&j===2||i===3&&j>=n-2;
    if(pier){panel(a,b,z3,top,white,.28);continue}
    if(recess)panel(a,b,z3,roof,shade,.1);
    if(stair)panel(a,b,0,roof,walnut,.12);
    for(let k=2;k<cfg.levels;k++){
     const z=k*floor,h=z+floor,key=g.design.seed+i*1024+j*32+k;
     if(recess&&k>=3){
      panel(a+.08,a+.29*pitch,z,h,tan,.22);
      bar(a,b,z+.47,walnut,.32);
      continue
     }
     if((turn||corner&&j===0)&&k>=3){
      panel(a,b,z,h,turn?walnut:shade,.14);
      panel(a+.22,b-.68,z,h-.56,tan,.23);
      post(a+.32,z,h,walnut,.38);
      const wide=k%3===1;
      if(turn)ledge(a+(wide?0:.8),b+1.48,z,z+(wide?1.08:.32),1.16,white);
      else ledge(a,b+(wide?1.45:0),z,z+(wide?1.08:.33),1.48,white);
      continue
     }
     const r=pitch*(stair ? .22 : end ? .31 : .315),l=mid-r,t=mid+r;
     panel(l,t,z+.26,h-.22,vent,.21);
     const color=nightPane(panes[(key*17%37)%6],key);
     panel(l+.14,t-.14,z+1.27,h-.34,color,.32);
     if(!stair&&!grazing){
      bar(l,t,z+.66,metal,.45);
      post(mid,z+1.08,h-.24,vent,.43);
      if(key%7===0)post(t-.18,z+1.19,h-.4,sky,.52)
     }
    }
    if(!stair&&!grazing){
     if(end&&j%2===0||!end&&j%2===1||recess){
      panel(a-.27,a+.32,z3,top,white,.55);
      post(a,z3,roof,white,.6)
     }
    }
   }
   for(let k=3;k<=cfg.levels;k++)bar(corner?pitch:0,cfg.letter==='A'&&i===0?L-pitch:L,k*floor,grazing?cool:white,.56);
   panel(0,L,roof,top,white,.32);
   for(const a of [0,L])post(a,z3,top,white,.48);
   if(oblique){
    const a=3.35*pitch,b=5.5*pitch,z=(cfg.bayFloor-1)*floor,h=z+floor;
    ledge(a-.64,b+.64,z-.54,h+.62,1.25,bronze);
    bar(a-.64,b+.64,z,walnut,1.34,2);
    panel(a,b,z+.15,h-.09,night?LIT_COOL:sky,1.33);
    for(let j=0;j<=6;j++)post(a+j*(b-a)/6,z+.15,h-.09,vent,1.43);
    bar(a,b,z+1.5,metal,1.5);
    for(const t of [a-.3,b+.3])post(t,z-.5,h+.5,bronze,1.52);
    bar(a-.64,b+.64,h+.53,bronze,1.4,2)
   }
   if(corner||cfg.letter==='B'&&i===8){
    const m=corner?1.5*pitch:.5*pitch;
    panel(m-1.16,m+1.16,z3+.28,z3+3.5,rgb('cfb68a'),.82);
    const [u,v,h]=proj(...at(m,z3+1.92,.95));
    const glyph=corner?[2,5,7,5,5]:[6,5,6,5,6];
    for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(glyph[r]&(4>>c)){
     put(u+c-1,v+r-2,h+(2-r)*.4+.19,shade)
    }
   }
  }
  capRings([ring],top,main?rgb('c9c9c6'):cool);
  if(main){
   // Set roof paths and service strips back from the white parapet.
   const path=[[len-3,6],[7,6],[7,41],[44,41],[80,6],[94,6]];
   for(let j=1;j<path.length;j++)line(P(...path[j-1],top+.08),P(...path[j],top+.08),rim,2);
   for(const [x,y,n] of [[16,36,4],[18,8,2],[86,8,2]]){
    for(let j=0;j<n;j++){
     const a=x+3.6*j;
     plate(a,y,2.84,2.24,metal,top+.19);
     plate(a,y,2.84,2.24,cool,top+.72);
     plate(a+.55,y+.48,1.6,1.35,slate,top+.79)
    }
   }
  }
  for(let i=0;i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length];
   if(main)line([...p,top+.04],[...q,top+.04],slate,3);
   line([...p,top+.08],[...q,top+.08],main?cream:tan,2);
   if(!main||north)continue;
   const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/4);
   for(let j=0;j<n;j++){
    const v=p.map((x,k)=>x+(q[k]-x)*j/n);
    line([...v,top+.12],[...v,top+.87],slate)
   }
   line([...p,top+.9],[...q,top+.9],cool)
  }
 }
}
