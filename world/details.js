// Street elevations derived from the east campus walk. Draw only outward
// faces, using the same world depth for railings, awnings and roofs.
function drawEast(g){
 const [bone,clay,ash,cream,pale,coal,gun,sky,shade,top,trim,brass,leaf]=
  colors('ece5d2 c6a57a b5aea3 e5c990 fff4d6 242d31 44545a 6991ab 82796d a69e8e ccc4b5 956429 35412b');
 const glassT=colors('365365 446373 527586 7393a1 89aaba 92b7ca');
 const labBlue=colors('305067 406984 548cba 64a1d0 79b6df 86bde4');
 const cloth=colors('927155 814539 797f80 e6e0d1 555b78 70433d 545045');
 function machines(x,y,h,n){
  for(let i=0;i<n;i++){
   box(x+i*2.6,y,2.1,2.45,h,.98,trim,ash,shade,grey);
   disk(x+i*2.6+1,y+1.2,2,1,gun,h+1.04)
  }
 }
 // Forecourts stop short of the surveyed carriageway. The signals and
 // crossings below are local photographic details, not surveyed nodes.
 if(g.id==='H029'){
  rect(1668,-683,60.4,18.85,rgb('c1b59e'),.08);
  rect(1722,-725,6.7,47,rgb('bcb19c'),.07);
  for(let j=0;j<9;j++){
   const x=1729+j*1.38;
   rect(x,-662,.74,10.4,ivory,.16);
   rect(1755+j*1.35,-662.2,.74,10.4,ivory,.16);
   rect(1731.5,-686+j*1.33,10.45,.69,ivory,.16)
  }
  for(const [x,y,s] of [[1728,-665,1],[1753,-665,-1],[1736,-649,1]]){
   line([x,y,.1],[x,y,7.2],slate,2);
   line([x+.34,y,0],[x+.34,y,7.1],bone);
   line([x,y,7],[x+s*6,y,6.6],bone);
   for(const t of [0,5.7]){
    const u=x+t*s;
    box(u-.4,y-.31,.8,.61,4.75,1.96,gun,coal,coal);
    disk(u,y+.38,1,1,night?(s===1?LIT_GREEN:LIT_WARM):rgb(s===1?'47d09d':'ff5738'),s===1?5.15:6.14)
   }
  }
 }
 if(g.id==='H031'){
  rect(1745,-680,42,10.9,rgb('b1a48d'),.06);
  for(let i=0;i<4;i++){
   const x=1759+i*19;
   line([x,-664,0],[x,-664,8.4],grey);
   line([x,-664,8.4],[x,-661,9.3],bone);
   line([x,-661,9.3],[x,-659,9.22],night?LIT_LAMP:ivory,2);
   glow(x,-660,9.3,10,9,142,108,54,10,true);
   glow(x,-660,0,31,15,104,79,37,1.6)
  }
 }
 if(g.id==='H066'){
  rect(1678,-106.7,43.1,10.4,trim,.11);
  for(let i=0;i<12;i++)line([1680+i*3.5,-106.6,.17],[1680+i*3.5,-97,.17],ash)
 }
 if(g.id==='W1228689191'){
  face([[1536,-250,.05],[1558,-260,.05],[1582,-175,.05],[1547,-176,.05]],rgb('918f85'));
  for(let i=0;i<6;i++)line([1545+3.61*i,-237+i*11,.07],[1547+3.61*i,-231+i*11,.07],ivory);
 }
 for(const part of g.parts){
  const {ring,base,top:h,levels:n,role}=part,dh=(h-base)/n;
  const dorm=role==='dorm',lab=role==='fins',cafe=role==='canteen',ribbon=role==='ribbon';
  const sign=Math.sign(ring.reduce((s,[x,y],i)=>s+x*ring[(i+1)%ring.length][1]-y*ring[(i+1)%ring.length][0],0));
  for(let i=0;!north&&i<ring.length;i++){
   const p=ring[i],q=ring[(i+1)%ring.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   if(!L)continue;
   const dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,nx=dy*sign,ny=-dx*sign;
   if((west?-nx:nx)+(south?ny:-ny)<=0)continue;
   const at=(t,z,d=0)=>[p[0]+dx*t+nx*d,p[1]+dy*t+ny*d,z];
   const patch=(a,b,z,v,c,d=.12)=>face([at(a,z,d),at(b,z,d),at(b,v,d),at(a,v,d)],c);
   const rule=(z,c,d=.17,t=1)=>line(at(0,z,d),at(L,z,d),c,t);
   const lit=nx*.94+ny*.58>.06,wall=lit?bone:ash,lip=lit?pale:trim;
   const S=ny>.8,N=ny<-.8,E=nx>.8;
   patch(0,L,base,h,role==='theatre'?rgb(lit?'824e48':'5d393c'):cafe||dorm?lit?cream:clay:wall,0);
   if(role==='gate'||role==='bridge'||role==='canopy'){
    rule(base,gun);rule(h,role==='canopy'?gun:lip);continue
   }
   if(role==='foyer'){
    patch(0,L,base,h,coal);
    for(let u=1;u<L;u+=2.15)line(at(u,base),at(u,h),gun);
    continue
   }
   if(role==='theatre'){
    for(let u=1;u<L;u+=3.5)line(at(u,base),at(u,h),rgb(lit?'744244':'53373b'));
    rule(base,coal);rule(h-.32,rgb('9b6b5f'));continue
   }
   if(dorm&&Math.abs(p[0]-1787.5)<2.8&&Math.abs(q[0]-1787.5)<2.8){
    patch(0,L,0,h,rgb('765842'));continue
   }
   if(dorm&&S&&L>7){
    // South-facing edges run east to west. Use the photo order on the
    // street side only. Inner court and rear balconies remain provisional.
    const span=Math.min(p[0],q[0]),index=span<1760?0:span<1780?1:span<1800?2:3;
    const groups=p[1]>-681?g.openings.south[index].repeats:null;
    const bays=groups?.length||Math.round(L/6.65),unit=L/(groups?groups.reduce((a,b)=>a+b):bays*2);
    let cursor=0;
    for(let j=0;j<bays;j++){
     const divisions=groups?.[dx<0?bays-1-j:j]||2,step=unit*divisions;
     const left=cursor,mid=left+step/2,r=left+step;cursor=r;
     const arch=(p[0]+dx*mid<1759&&p[0]+dx*mid>1751)||(p[0]+dx*mid>1816&&p[0]+dx*mid<1823);
     for(let f=0;f<n;f++){
      const z=f*dh;
      patch(left+.43,r-.45,z+.28,z+dh-.22,coal);
      for(let k=0;k<divisions;k++){
       const u=left+.49+k*unit;
       patch(u,u+unit-.98,z+.35,z+dh-.55,nightPane(gun,Math.floor(p[0])*13+j*89+k*17+f*23));
       const key=(j*7+f*17+k*23+(p[0]|0))%37;
       if(key%4)line(at(u+.5,z+1.2,.48),at(u+.5,z+2.22,.48),cloth[key%7],2)
      }
      for(let k=0;k<4;k++){
       const u=left+step*k/4,v=u+step/4,d1=.52+.8*Math.sin(k*Math.PI/4),d2=.52+.8*Math.sin((k+1)*Math.PI/4);
       const bar=(z,c,t=1)=>line(at(u,z,d1),at(v,z,d2),c,t);
       face([at(u,z+.11,d1),at(v,z+.11,d2),at(v,z+.48,d2),at(u,z+.48,d1)],ash);
       bar(z+.5,wall);bar(z+1.36,lip);
       for(let a=0;a<2;a++){
        const m=u+(v-u)*a/2,d=d1+(d2-d1)*a/2;
        line(at(m,z+.48,d),at(m,z+(f<2?2.88:1.36),d),f<2?ash:trim)
       }
       if(f===n-1){bar(h-.22,ash,3);bar(h,lip)}
      }
      if(divisions===2)line(at(mid,z+.3,.91),at(mid,z+dh,.91),trim);
      patch(left-.51,left+.54,z+.86,z+2.7,coal,1.25);
      line(at(left-.32,z+2.48,.61),at(left+.4,z+2.48,.61),grey)
     }
     if(arch){
      for(let k=0;k<=12;k++){
       const a=k*Math.PI/12,u=mid+step*.46*Math.cos(a);
       line(at(u,h-1.5+1.85*Math.sin(a),1.4),at(u,h+1.26,1.4),bone);
      }
      line(at(left,h+1.3,1.45),at(r,h+1.3,1.45),ash)
     }
    }
    continue
   }
   if(cafe){
    rule(5.15,trim,0,2);rule(10.92,wall,0,3);
    if((S||E)&&L>=25){
     const shop=S?g.openings.south:g.openings.east,count=shop.bays;
     const litSign=night?LIT_WHITE:white,strip=night?LIT_GREEN:rgb('479973');
     for(let j=0;j<count;j++){
      const a=L*j/count+.4,b=L*(j+1)/count-.42;
      patch(a,b,.18,4.6,coal);patch(a,b,6.14,10.47,gun);
      patch(a,b,6.41,10.13,night?LIT_HALL:rgb('b3b895'));
      if(night)patch(a,b,.42,2.89,j%2?LIT_SHOP:LIT_COOL);
      for(let u=a+1;u<b;u+=1.55){
       line(at(u,6.34),at(u,10.41),metal);
       line(at(u,.3),at(u,3),j%2?ash:shade);
       line(at(u-.45,9.53),at(u+.35,9.53),pale)
      }
      const center=(a+b)/2;
      glow(...at(center,7.82,.35),17,9,49,29,5,11);
      glow(...at(center,.2,3.5),23,11,35,43,22,.75);
      line(at(a,5.92),at(b,5.92),lip);
     }
     // One continuous navy fascia, green logo and illuminated underline.
     const a=L*shop.signStart/count+.23,b=L*shop.signEnd/count-.21;
     patch(a,b,3.03,4.96,night?LIT_NAVY:rgb('142d48'),.42);
     line(at(a,3.09,.53),at(b,3.09,.53),strip);
     const logo=a+(b-a)*.20;
     disk(...at(logo,4.07,.56).slice(0,2),2,1,strip,4.1);
     for(let k=0;k<6;k++){
      const u=a+(b-a)*.34+1.44*k;
      line(at(u,3.73,.57),at(u,4.42,.57),litSign);
      line(at(u,4.07,.58),at(u+.52,4.22,.58),litSign)
     }
     for(let k=0;k<4;k++)glow(...at(a+(b-a)*(k+.5)/4,3.37,.8),12,5,7,62,45,5.3);
     glow(...at((a+b)/2,.25,2.5),31,13,5,43,23,1.25);
    }else if(E&&p[1]>-690&&L>5){
     const count=g.openings.cornerWindows;
     for(let j=0;j<count;j++){
      const u=.8+(j+.5)*Math.min(8,L-.8)/count;
      patch(u-.5,u+.5,7,9.8,glass);
      line(at(u,7.08),at(u,9.68),bone)
     }
    }else if(L>5){
     for(let u=1.6;u<L;u+=3.1){patch(u-.61,u+.61,7,9.8,glass);patch(u-.7,u+.7,.65,3.7,gun)}
    }
    continue
   }
   if(role==='service'){
    const openings=N?g.openings.north.serviceWindows:Math.floor(L/5.35);
    for(let j=0;j<openings;j++){const u=(j+.5)*L/openings;patch(u-2,u+2,2.32,4.03,coal)}
    rule(h-.5,trim);continue
   }
   if(role==='entry'&&N){
    patch(.85,L-.85,.5,h-.84,gun);
    const [cols,rows]=g.openings.north.glazing,w=(L-1.86)/cols,v=(h-1.38)/rows;
    for(let j=0;j<cols;j++)for(let k=0;k<rows;k++){
     const a=.93+w*j,z=.5+v*k;
     patch(a,a+w-.11,z,z+v-.1,labBlue[Math.min(5,Math.floor(k*.74)+(j>1?1:0))],.24);
     line(at(a,z,.3),at(a,z+v,.3),gun);
     if(j===0)line(at(a,z,.31),at(L-.93,z,.31),metal)
    }
    patch(6.5,L-6.5,.1,3.3,coal,.3);
    for(let u=6.5;u<L-6;u+=1.8)line(at(u,.3,.39),at(u,3.4,.39),trim);
    line(at(6.45,1.8,.45),at(L-6.41,1.8,.45),rgb('3275ac'));
    rule(h,lip,.36,2);continue
   }
   if(role==='crown'){
    patch(.2,L-.2,base+.22,h-.24,shade);
    for(let u=1;u<L;u+=5.7)line(at(u,base),at(u,h),wall,2);
    rule(base+.94,trim);rule(h-.12,bone,.35,2);continue
   }
   if(ribbon||role==='base'){
    const count=Math.max(1,Math.round(L/2.15)),step=L/count;
    for(let j=0;j<n;j++){
     const z=base+j*dh;
     patch(0,L,z+.81,z+dh-.79,coal);
     for(let k=0;k<count;k++){
      const u=k*step;
      const tone=(Math.floor((u+p[0])/9)+j*7+Math.floor(k/4))%3;
      patch(u+.06,u+step-.15,z+1.04,z+dh-.93,nightPane(glassT[(lit?3:1)+tone],i*47+j*53+(k>>1)*13+base*10));
      line(at(u,z+.85),at(u,z+dh-.85),gun)
     }
     rule(z+dh-1.22,coal);
     rule(z+.78,lit?trim:ash,.29);rule(z+.38,lip,.33);
     if(!ribbon)for(let u=0;u<L;u+=8)patch(u,u+Math.min(1.4,L-u),z,z+dh,lit?ash:shade,.68)
    }
    if(!ribbon&&L>37){
     const c=L*.5;
     patch(c-10,c+10,.1,9.1,coal,.8);
     for(let i=-2;i<=2;i++)patch(c+4.55*i-.53,c+4.55*i+.53,0,9.3,ash,1.05);
    }
    rule(h,lip);continue
   }
   if(L<2)continue;
   if(lab&&N){
    for(const [f,row] of g.openings.north.fins.entries()){
     const z=base+dh*f,unit=L/(row.split('').reduce((w,t)=>w+(t==='W'?1:.59),0));
     let a=0;
     for(let k=0;k<row.length;k++){
      const window=row[k]==='W',b=a+unit*(window?1:.59);
      patch(a+.13,b-.13,z+.14,z+dh-.19,window?gun:rgb('603b2e'));
      if(window){
       patch(a+.22,b-.22,z+.35,z+dh-.88,nightPane(glassT[2+k%3],k*79+f*11));
       line(at(a+.18,z+1.52),at(b-.18,z+1.52),slate)
      }else for(let v=z+.5;v<z+dh;v+=.8)line(at(a+.2,v),at(b-.22,v),rgb('774b3b'));
      line(at(a,z,.45),at(a,z+dh,.45),bone);a=b
     }
     rule(z+.12,bone)
    }
    continue
   }
   const count=Math.max(1,Math.round(L/(lab?2.4:3.7))),pitch=L/count;
   for(let f=0;f<n;f++){
    const z=base+dh*f;
    for(let k=0;k<count;k++){
     const u=k*pitch,a=lab?.16:.6;
     const slat=lab&&((k+f*2)%5<2);
     patch(u+a,u+pitch-a,z+(lab?.25:.82),z+dh-.18,slat?rgb('553c32'):gun);
     if(!slat){
      patch(u+a+.19,u+pitch-a-.17,z+1,z+dh-.6,glassT[(k+f)%3+1]);
      line(at(u+a,z+2.28),at(u+pitch-a,z+2.28),slate)
     }else for(let v=z+.6;v<z+dh;v+=.81)line(at(u+.31,v),at(u+pitch-.31,v),rgb('785849'));
     if(lab)line(at(u,z,.42),at(u,z+dh,.42),lip);
     if(dorm&&k%3===1)patch(u-.45,u+.4,z+1,z+2.4,shade)
    }
    rule(z+.1,lab?bone:trim)
   }
  }
  capRings([ring],h,role==='canopy'?gun:role==='theatre'?rgb('8a6960'):top);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   line([...a,h+.07],[...b,h+.07],shade,2);
   line([...a,h+.11],[...b,h+.11],role==='canopy'?gun:bone)
  }
 }
 if(g.id==='H031')dormDetails();
 if(g.id==='H029')diningDetails();
 if(g.id==='H066')labDetails();
 if(g.id==='W1228689191')computingDetails();
 function dormDetails(){
  const y=-672.48;
  if(south&&!north){
   face([[1785,-677,1.2],[1790,-677,1.2],[1790,-677,17.9],[1785,-677,17.9]],rgb('4b4038'));
   face([[1781.65,y,18.5],[1793.35,y,18.5],[1787.5,y,23.6]],bone,slate);
   face([[1783,y+.1,19.36],[1792,y+.1,19.36],[1787.5,y+.1,22.59]],clay,shade);
   for(const x of [1781.65,1793.35])line([x,y,19.22],[1787.5,y,23.7],pale);
   line([1781.3,y,19.27],[1793.7,y,19.27],bone,2)
  }
  for(const x of [1784.7,1789.9])box(x,-675.3,.58,1.86,0,18.2,bone,cream,clay,ash);
  for(let i=0;i<7;i++)rect(1784,-670.3-i*.59,7,.57,i%2?trim:ash,.17*i);
  for(const [x,y] of [[1758,-717],[1815,-725],[1760,-685],[1814,-684]]){
   box(x,y,6.3,4.3,19.7,1.46,bone,trim,shade,grey);
   machines(x+7,y+.5,19.7,2)
  }
  // Notice boards and clipped hedges in front of the west end.
  for(let i=0;i<4;i++){
   const x=1747+i*4.2;
   box(x,-670.2,4,.46,.8,1.96,gun,blue,gun,coal);
   for(let j=0;j<3;j++)line([x+.4+j,-669.6,1.3],[x+1.1+j,-669.6,2.1],j===i?rust:trim);
   line([x,-670,.1],[x,-670,3],coal);
  }
  box(1746.7,-670.9,17.5,1.65,2.87,.22,rgb('29537c'),gun,gun);
  for(let i=0;i<5;i++)disk(1769+i*3.25,-671.3,4,3,leaf,1.32)
 }
 function diningDetails(){
  function tower(x,y,side,round){
   const at=(a,z,d=0)=>side?[x+d,y+a,z]:[x+a,y+d,z];
   const slab=(w,d,z,h,c)=>box(x-(side?d:w)/2,y-(side?w:d)/2,side?d:w,side?w:d,z,h,c,cream,clay,ash);
   slab(7.8,2,0,13.34,bone);slab(8.4,2.45,13.34,.57,pale);
   if(!north&&(side?!west:south)){
    const pts=Array.from({length:round?26:4},(_,k)=>{const a=k*2*Math.PI/(round?26:4);return at(2.52*Math.cos(a),8.55+2.47*Math.sin(a),1.12)});
    face(pts,gun,bone);line(at(0,6.27,1.22),at(0,10.83,1.22),coal);
    line(at(-2.26,8.55,1.22),at(2.26,8.55,1.22),grey);
    if(!round)face([at(-3,1,1.3),at(3,1,1.3),at(3,5.25,1.3),at(-3,5.25,1.3)],coal,gun)
   }
  }
  tower(1676,-682,false,true);tower(1723,-689,true,false);tower(1723.3,-717.4,true,false);
  for(const [x,y,n] of [[1673,-730,6],[1701,-730,5],[1684,-709,6]])machines(x,y,11.6,n);
  for(const [x,y] of [[1675,-686],[1719,-689],[1718,-716],[1681,-729]]){
   for(let i=0;i<3;i++)box(x+i*1.6,y,1,1,11.62,3.3+i*.62,bone,ash,grey,slate)
  }
  for(let i=0;i<7;i++)line([1720+i*.87,-692,13.6+i*i*.082],[1720+i*.87,-686,13.6+i*i*.082],i%2?bone:trim,2);
  for(let x=1671;x<1720;x+=6)line([x,-730,11.52],[x,-686,11.52],rgb('948c7c'));
  box(1692,-713,14,11,11.65,.7,ash,grey,shade);
  for(let i=0;i<6;i++)box(1692.5+i*2.2,-712,1.77,9,12.5,.28,sky,gun,shade,slate);
  // Individual metal sign letters are just a few pixels high at map scale.
  for(const side of [0,1])for(let i=0;i<6;i++){
   const at=(u,z)=>side?[1723,-696-i*3-u,z]:[1689+i*3.6+u,-680,z];
   line(at(.8,11.5),at(.8,14.25),brass);
   for(const z of [12.25,13.13,13.79])line(at(0,z),at(1.58,z+.1),z>13.6?rgb('ebce78'):brass);
   line(at(.18,12.05),at(1.45,14),brass)
  }
  // Bronze globe on a square plinth.
  box(1724.7,-677.6,2.75,2.75,.1,1.77,grey,slate,gun);
  for(let j=0;j<12;j++){
   const a=(j-6)*Math.PI/12,r=2.12*Math.cos(a);
   disk(1726,-676,Math.round(2.78*r),Math.max(1,Math.round(1.4*r)),[coal,gun,shade,ash][Math.floor(j/3)],4.03+2.05*Math.sin(a))
  }
  for(let j=0;j<26;j++){
   const a=j*Math.PI/13;
   line([1726+2.1*Math.cos(a),-676+1.3*Math.sin(a),4.1+1.9*Math.sin(a)],
    [1726+2.1*Math.cos(a+.25),-676+1.3*Math.sin(a+.25),4.1+1.9*Math.sin(a+.25)],bone)
  }
  for(let i=0;i<46;i++){
   const x=i<29?1675+i*1.55+Math.cos(i*14)*.28:1727.8,y=i<29?-675.7+Math.sin(i*27)*.93:-695-(i-29)*1.32;
   bike(x,y,i)
  }
 }
 function bike(x,y,i){
  for(const k of [-.57,.57])disk(x+k*.43,y+k,1,1,coal,.42);
  line([x-.22,y-.6,.44],[x+.21,y+.52,1.12],i%5===0?rust:i%3?gun:ash);
  line([x-.44,y-.42,1.22],[x+.1,y-.47,1.22],coal)
 }
 function labDetails(){
  const {podium,top:h,setback,sideInset}=g.design.section;
  const y=-97+setback;
  box(1678.95+sideInset,y-.22,41.3-2*sideInset,42.7-setback,h+3.4,.8,bone,trim,ash,grey);
  for(let i=0;i<6;i++)line([1683+i*5.65,y+2,h+4.34],[1683+i*5.65,-57,h+4.34],trim);
  machines(1684,-73,h+4.45,5);machines(1703,-64,h+4.45,4);
  box(1683,-64,6.6,4.3,h+4.4,2.46,bone,trim,ash,grey);
  for(let i=0;i<2;i++){
   const x=1682+i*7;
   box(x,-93,4.8,4.2,podium+.25,1.7,trim,ash,grey);
   for(const u of [x+1.1,x+3.6]){
    disk(u,-91,2,2,gun,podium+2.1);
    line([u,-90,podium+2],[u,-88,podium+3],shade);
    line([u,-88,podium+3],[u,y,podium+3],trim,2)
   }
  }
  for(let i=0;i<6;i++)rect(1702,-101.4+i*.69,16,.78,i%2?ash:trim,.08+i*.12);
  box(1705.8,-99.5,8.6,2.6,3.6,.38,bone,trim,ash,grey);
  for(const x of [1706,1714])line([x,-99.25,.5],[x,-99.25,3.7],trim);
  for(const x of [1681,1685,1691,1698,1702,1718]){
   box(x-.46,-100,.94,.94,.05,.93,shade,grey,gun);
   for(let j=0;j<10;j++){
    const a=j*2.4;line([x,-100,1.22],[x+1.52*Math.cos(a),-100+1.52*Math.sin(a),1.26+.77*Math.cos(j*2)],j%2?leaf:rgb('54663c'))
   }
  }
  for(let i=0;i<5;i++)bike(1683+i*1.7,-102.2,i)
 }
 function computingDetails(){
  const p=g.rings[0],at=(t,z,k=0)=>[p[8][0]+(p[9][0]-p[8][0])*t+k*1.65,p[8][1]+(p[9][1]-p[8][1])*t+k*8.25,z];
  for(let k=0;k<=1;k++){
   for(const f of [.16,.6])line(at(.38,.2,k),at(f,10.12,k),coal,4);
   line(at(0,10.7,k),at(1,10.7,k),gun,2);
   line(at(0,7.22,k),at(1,7.22,k),metal);
   for(let j=0;j<=27;j++)line(at(j/27,6.15,k),at(j/27,7.17,k),metal)
  }
  for(let j=0;j<15;j++)line(at(j/14,10.8),at(j/14,10.8,1),metal);
  // Roof vents, screened plant, and service walkways recessed from edges.
  for(const [x,y,z,w] of [[1496,-261,36.7,19],[1511,-201,36.7,10],[1599,-289,36.7,11],[1638,-192,28.45,14]]){
   box(x,y,w,6,z+.3,.48,grey,ash,grey,slate);
   for(let k=1;k<w-1;k+=2.2)box(x+k,y+.51,1.7,4.98,z+.9,.32,gun,ash,slate,grey);
   line([x,y+7,z+.4],[x+w,y+7,z+.4],trim)
  }
  for(let i=0;i<18;i++){
   const x=1516+i*1.32,y=-203-i*.64;
   line([x,y,i*.29],[x,y+5,i*.29],trim,3)
  }
  for(let i=0;i<16;i++){
   const z=i*.26,x=1632.3-i*.57;
   face([[x,-244,z],[x+2.47,-233,z],[x+3.17,-233,z],[x+.7,-244,z]],i%2?trim:ash);
   face([[x,-244,z],[x-2,-254,0],[x-1.3,-254,0],[x+.7,-244,z]],leaf);
   if(i<11)bike(1636.2,-240+i*1.7,i)
  }
  // Service penthouses, condenser banks, entrance stairs.
  for(const [x,y,h,n] of [[1475,-259,36.7,6],[1493,-183,36.7,5],[1580,-281,36.7,5],[1617,-199,28.45,7]]){
   machines(x,y,h+.4,n);machines(x,y+3.4,h+.4,n);
   box(x+1,y-5,6.4,3.7,h+.37,2.64,trim,ash,shade,slate)
  }
  for(let j=0;j<12;j++){
   const u=1498+j*1.87,v=-159-(u-1498)*.51;
   line([u,v,0],[u-3.6,v-7,4.9],bone,3)
  }
 }
}
