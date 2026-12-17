// West 1–3 share a building type, not a fixed-size sprite. The roof is
// swept from the ridge out to the eaves, including the upturned corners.
function dormRoof(g,part){
 const {at,L,D}=dormFrame(g),h=part.top,rise=part.ridge[0][2]-h;
 const [soffit,fascia,ridge,lit,dim,edge,slate,grey]=
  colors('e3d9be 65382f adb1ab 697785 434f5e 525e67 38444d 808b94');
 // At a given height the roof has a rectangular perimeter. Truncate the
 // two ends toward the ridge without fanning out the north/south tile runs.
 function pt(side,f,t){
  const a=-1.05+6.05*t,b=L-a,c=-1.14+(D/2+1.14)*t,d=D-c;
  const length=side<2?b-a:d-c;
  const curl=Math.pow(Math.max(0,1-Math.min(f,1-f)*length/5),2)*Math.pow(1-t,4);
  const z=h+.28+(rise-.28)*(.7*t+.3*t*t)+1.13*curl;
  if(side<2)return at(a+f*(b-a),side===0?d:c,z);
  return at(side===2?a:b,c+f*(d-c),z)
 }
 for(let s=0;s<4;s++){
  const col=[lit,dim,edge,grey][s];
  const steps=s<2?Math.round(L/1.55):12;
  for(let j=0;j<steps;j++){
   const u=j/steps,v=(j+1)/steps;
   const p=pt(s,u,0),q=pt(s,v,0);
   const below=([x,y,z])=>[x,y,z-.47];
   face([p,q,below(q),below(p)],soffit);
   line(below(p),below(q),fascia,2);
   for(let k=0;k<4;k++){
    const a=k/4,b=a+.25;
    face([pt(s,u,a),pt(s,v,a),pt(s,v,b),pt(s,u,b)],col)
   }
   line(p,q,fascia)
  }
  if(s<2){
   for(let x=.5;x<L;x+=1.56){
    const tile=t=>{
     const left=-1.05+6.05*t;
     return pt(s,(x-left)/(L-2*left),t)
    };
    const end=Math.min(1,(Math.min(L-x,x)+1.05)/6.05);
    for(let j=0;j<4;j++)line(tile(j*end/4),tile((j+1)*end/4),s?slate:edge)
   }
   for(const f of [0,1]){
    for(let j=0;j<8;j++)line(pt(s,f,j/8),pt(s,f,(j+1)/8),ridge);
    const [x,y,z]=pt(s,f,0);
    line([x,y,z-.2],[x,y,z+.42],fascia)
   }
  }
 }
 const [a,b]=part.ridge;
 line(a,b,slate,2);line(a,b,ridge);
 for(const [x,y,z] of [a,b])line([x,y,z],[x,y,z+.45],edge)
}

function drawWestDorm(g){
 const cfg=g.west,flat=cfg.kind==='flatDorm';
 const [cream,shade,sand,grey,light,shadow,steel,ink,venetian,glass,blue]=
  colors('f1e4c7 c2b9a6 e0d0aa 928d80 f8f3e7 766e61 8d999c 2a3540 404a4c 75959e 385c73');
 const panes=colors('425663 4b616b 344851 576d74 597581');
 for(const [index,part] of g.parts.entries()){
  const {ring,top,base,levels:n,role}=part,wash=role==='washroom',hut=role==='hut';
  const dh=(top-base)/(n||1);
  const sign=Math.sign(ring.reduce((sum,[x,y],i)=>sum+x*ring[(i+1)%ring.length][1]-y*ring[(i+1)%ring.length][0],0));
  for(let i=0;!north&&i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   const dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,nx=dy*sign,ny=-dx*sign;
   if((west?-nx:nx)+(south?ny:-ny)<=0)continue;
   const end=Math.abs(nx)>.76,front=ny>.76,sun=nx*.94+ny*.58>0;
   const A=(x,z,o=0)=>[p[0]+x*dx+o*nx,p[1]+x*dy+o*ny,z];
   const rect=(x,r,z,h,c,o=.13)=>face([A(x,z,o),A(r,z,o),A(r,h,o),A(x,h,o)],c);
   const bar=(x,r,z,c,o=.21,w=1)=>line(A(x,z,o),A(r,z,o),c,w);
   const pipe=(x,z,h,c,o=.25)=>line(A(x,z,o),A(x,h,o),c);
   rect(0,L,base,top,sun?(flat?sand:cream):shade,0);
   if(hut)continue;
   rect(0,L,0,1.12,sun?grey:shadow,.08);
   bar(0,L,1.13,sun?shade:grey);
   bar(0,L,top-.24,shadow,.22,2);
   if(!flat&&end&&!wash){
    // On the short west wall IMG_1977 shows a single recessed window column.
    rect(L*.39,L*.61,1.2,top-.4,sun?shade:grey);
    pipe(L*.39,1,top-.39,light);
    rect(L*.7,L*.7+1.08,2.7,3.3,light,.36);
    bar(L*.7,L*.7+1.08,2.78,ink,.42)
   }
   if(wash){
    pipe(.42,.21,top,grey);pipe(L-.3,.21,top,light)
   }
   const count=wash?(end?2:3):flat?cfg.bays[i]:end?1:cfg.bays;
   const pitch=L/count;
   for(let k=0;k<n;k++){
    const z=k*dh;
    if(flat)bar(0,L,z+dh-.06,sun?cream:grey);
    for(let j=0;j<count;j++){
     const m=(j+.5)*pitch,key=g.design.seed+index*1709+i*113+k*23+j;
     const pane=night&&key%5===0?LIT_COOL:nightPane(panes[(key*7+j*k)%5],key);
     if(wash){
      const a=m-.61,b=m+.61,y=z+1.78;
      rect(a-.11,b+.11,y-.09,y+.96,shadow,.2);
      rect(a,b,y,y+.86,night&&((j+k+index)%3===0)?LIT_HALL:pane,.32);
      if(k<2)bar(a,b,y+.42,steel,.42);
      bar(a-.08,b+.08,y-.04,grey,.43);
      continue
     }
     if(flat){
      const louvre=front&&j%3===(count-2)%3&&j<count-1&&j>0;
      const w=end ? .91 : Math.min(1.44,pitch*.36);
      const a=m-w,b=m+w,lo=z+1.06,hi=z+dh-.68;
      rect(a-.08,b+.08,lo-.06,hi+.09,ink,.19);
      rect(a+.1,b-.1,lo+.1,hi-.18,pane,.29);
      bar(a,b,hi-.49,ink,.37);
      for(const f of (end?[.5]:[.25,.5,.75]))pipe(a+f*2*w,lo,hi,ink,.42);
      if(!end){
       bar(a-.1,b+.1,lo-.13,light,.45);
       pipe(j*pitch,0,top-.18,cream,.39)
      }
      if(louvre&&k>0){
       const l=j*pitch+.21,r=l+pitch-.26;
       rect(l,r,z+.06,z+1.32,ink,.82);
       for(const dz of [.32,.82,1.26])bar(l,r,z+dz,venetian,.92);
       pipe((l+r)/2,z,z+1.32,ink,1)
      }
      continue
     }
     const a=m-(end?1.34:1.01),b=2*m-a,lo=z+1,hi=z+dh-.62;
     rect(a-.17,b+.17,lo-.14,hi+.08,sun?shade:grey,.18);
     rect(a,b,lo,hi,pane,.26);
     bar(a,b,hi-.46,end?ink:shade,.36);
     pipe(m,lo,hi-.45,end?ink:light,.39);
     bar(a-.15,b+.14,lo-.06,light,.4);
     if(k===0){
      for(const x of [a+.37,b-.37])pipe(x,lo,hi,ink,.45);
      bar(a,b,lo+.82,ink,.47)
     }
     if(front){
      const x=a-1.08;
      rect(x,x+.97,lo+.12,lo+.97,shade,.63);
      bar(x,x+.97,lo+.11,shadow,.72);
      bar(x+.25,x+.65,lo+.6,venetian,.76);
      if(k>0)bar(a,b,lo-.36,shadow,.81)
     }
    }
   }
   if(!flat&&!wash)pipe(.19,.1,top-.4,grey,.3);
   if(wash&&night)glow(...A(L/2,dh+2.2,.42),9,6,25,29,24,top)
   if(flat){
    // Pale soffit with a thin dark rim, including the return at the east end.
    face([A(0,top),A(L,top),A(L,top,1.12),A(0,top,1.12)],light);
    bar(0,L,top-.11,light,1.12,2);bar(0,L,top+.25,shadow,1.14)
   }
  }
  capRings([ring],top,flat?rgb('d2cec3'):grey);
  if(part.ridge)dormRoof(g,part);
  if(flat||wash)for(let j=0;j<ring.length;j++)
   line([...ring[j],top+.14],[...ring[(j+1)%ring.length],top+.14],wash?shadow:light);
  if(wash){
   for(const [a,b,c,d] of part.panels){
    for(const p of [a,b])line([p[0],p[1],top],p,ink);
    face([a,b,c,d],south||north?blue:venetian,ink);
    const between=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
    for(let j=1;j<6;j++)line(between(a,b,j/6),between(d,c,j/6),south||north?glass:steel);
    line(a,b,steel);line(c,d,ink)
   }
  }
 }
}
