// Drawing grid at 1.5x PDF size. Scale bar 415 units = 100 m. The old
// library's south portal anchors both OSM records. The street grid already
// accounts for grid north, so no second rotation is applied to this plate.
const lx=u=>-220+(u-474)/4.15,ly=v=>-222+(v-828)/4.15;
const [ochre,shadeWall,cream,mortar,bronze,roofDeck,roofEdge,brick]=colors('d5b492 a7826d ffedc2 b39980 845943 c6c1af 96968b ae5842');
const pane=colors('355165 486776 33566b 365162 507588');
const onPlan=(u,v,w,d,c,z=0)=>rect(lx(u),ly(v),w/4.15,d/4.15,c,z);
onPlan(191,319,478,520,concrete);
onPlan(244,831,464,22,concrete);
onPlan(337,404,101,111,rgb('87a755'));
onPlan(522,414,82,100,rgb('88ab57'));
for(const u of [349,384,541,575])for(let j=0;j<3;j++)onPlan(u,421+j*30,17,14,rgb('53804a'));
for(const u of [210,508]){
 onPlan(u,877,230,157,ivory);
 onPlan(u+4,881,222,149,rgb('90b658'));
 for(let j=0;j<4;j++)onPlan(u+5+j*54,882,25,146,rgb('99bd61'));
}
onPlan(447,840,54,218,concrete);
function oval(x,y,r,s,c,h){
 face(Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),y+s*Math.sin(i*Math.PI/24),h]),c)
}
// Forecourt fountain is retained from the photo notes, dimensions indicative.
for(const [r,c] of [[13,concrete],[12,ivory],[11,slate],[10,water],[7,rgb('6db9b5')]])oval(-220,-191,r,r,c,(14-r)*.11);
for(let j=-3;j<=3;j++){
 line([-220+j*1.9,-191,1],[-220+j*.42,-191,8-Math.abs(j)*1.8],j%2?white:rgb('beeddf'));
}
for(let i=0;i<9;i++)onPlan(423+i*2,862-i*3,102-4*i,4,i%2?cream:mortar,i*.22);
for(let i=0;i<7;i++)onPlan(646-i*4,614,5,100,i%2?cream:mortar,i*.2);
for(let i=0;i<7;i++)oval(lx(735),ly(455),6.2-i*.58,6.2-i*.58,i%2?concrete:ivory,.1*i);
oval(lx(735),ly(455),3.5,3.5,cream,.9);
for(let i=0;i<13;i++){
 const t=i*.136-1.57,at=r=>[lx(735)+r*Math.cos(t),ly(455)+r*Math.sin(t),1.15+i*.16];
 line(at(3.7),at(6.2),i%2?grey:mortar,2)
}
onPlan(699,388,8,132,concrete);
onPlan(709,389,61,10,concrete);
onPlan(777,412,12,112,concrete);
onPlan(629,635,72,54,concrete);
onPlan(694,606,152,33,concrete);
function parking(u,v,n){
 const x=lx(u),y=ly(v);
 rect(x,y,n*3,5.1,rgb('afa998'),.14,grey);
 for(let j=0;j<=n;j++){
  line([x+j*3,y,.2],[x+j*3,y+5,.2],ivory);
  if(j===n||j%5===0||j%7===3)continue;
  const a=x+j*3+.64,car=[ivory,slate,rust,white,metal][(j+v)%5];
  box(a,y+.54,1.79,4,.25,.87,car,car,metal,slate);
  box(a+.08,y+1.35,1.63,2.28,1.12,.51,car,glass,slate,slate)
 }
}
parking(253,217,14);parking(253,250,14);parking(229,866,13);
onPlan(287,298,156,21,concrete,.12);
for(let k=0;k<4;k++)onPlan(526+k*64,221,52,10,concrete,.14);
for(let i=0;i<10;i++)onPlan(740+i*5,458+i,5,12,i%2?mortar:cream);
function hall(u,v,a,b,n,style=0){
 const x=lx(u),y=ly(v),w=(a-u)/4.15,d=(b-v)/4.15;
 const old=style===2,service=n===1,h=n*(old?4.05:4.18)+.75;
 const light=old?rgb('dec7a7'):service?ochre:style===1?brick:rgb('d79b72');
 const dark=old?rgb('a8907c'):service?mortar:style===1?rgb('804133'):rgb('9a604a');
 shadow(x,y,w,d,h);
 box(x,y,w,d,0,h,roofDeck,light,dark);
 for(let side=0;!north&&side<2;side++){
  const len=side?d:w,span=old?3.6:4.3,num=Math.max(1,Math.round((len-.8)/span)),step=(len-.8)/num;
  if(len<2)continue;
  const at=(t,z)=>side?[x+(west?-.08:w+.08),y+t,z]:[x+t,y+(south?d+.08:-.08),z];
  const panel=(l,r,z,q,c)=>face([at(l,z),at(r,z),at(r,q),at(l,q)],c);
  panel(0,len,.05,.96,side?bronze:mortar);
  for(let k=0;k<n;k++){
   const z=1.5+k*(old?4.05:4.18);
   if(!old)panel(.1,len-.1,z-.17,z+2.72,side?bronze:rgb('93523f'));
   for(let i=0;i<num;i++){
    const l=.4+(i+(old?.22:.11))*step,r=.4+(i+(old?.78:.89))*step;
    panel(l,r,z,z+2.48,side?ink:pane[(i+2*k+u)%5]);
    line(at(l,z),at(r,z),side?metal:cream);
    line(at((l+r)/2,z+.1),at((l+r)/2,z+2.44),side?metal:rgb('90acae'));
    if(!old)line(at(l,z+1.66),at(r,z+1.66),metal);
   }
   line(at(0,z-.35),at(len,z-.35),side?mortar:cream)
  }
  if(!old)for(let i=0;i<=num;i++){
   const mid=.4+i*step;
   panel(mid-.25,mid+.25,.95,h-.25,side?ochre:cream);
  }
  line(at(0,h-.76),at(len,h-.76),side?mortar:cream,2)
 }
 if(old){roof(x,y,w,d,h,Math.min(3.55,Math.min(w,d)*.29));return}
 box(x-.27,y-.27,w+.54,d+.54,h,.43,cream,cream,mortar,grey);
 rect(x+.6,y+.6,w-1.2,d-1.2,roofDeck,h+.5,roofEdge);
 for(let i=4;i<w-1;i+=4)line([x+i,y+.8,h+.56],[x+i,y+d-.8,h+.56],rgb('b1ad9f'));
 if(w>12&&d>9&&!service){
  box(x+2,y+2,5,3,h+.6,1.2,cream,light,dark,grey);
  for(let i=0;i<Math.min(4,(w-12)/6);i++)box(x+9+i*5,y+2,2.7,2.5,h+.6,.8,ivory,grey,slate,grey)
 }
}
// North and west stacks, the two light courts with low links, and east steps.
for(const piece of LIBRARY_BLOCKS)hall(...piece);
// Semicircular shoulder between the five-storey core and east reading room.
for(let i=0;i<12;i++){
 const t=(i-6)*Math.PI/12,s=(i-5)*Math.PI/12;
 const at=(a,z)=>[lx(472+44*Math.cos(a)),ly(649+44*Math.sin(a)),z];
 face([at(t,0),at(s,0),at(s,21.65),at(t,21.65)],brick,bronze);
 for(let j=0;j<5;j++){
  const z=1.65+j*4.18;
  face([at(t,z),at(s,z),at(s,z+2.5),at(t,z+2.5)],glass,metal)
 }
 face([[lx(472),ly(649),22.18],at(t,22.18),at(s,22.18)],roofDeck);
 line(at(t,22.25),at(s,22.25),cream)
}
box(lx(605),ly(632),1.15,16,1.4,8.1,mortar,glass,glass);
box(lx(600),ly(628),4.8,18,9.55,.62,cream,ochre,mortar);
for(let j=0;j<6;j++)box(lx(615),ly(632)+j*3,.6,.7,1.3,8.2,ivory,cream,mortar,grey);
// South portico and narrow side steps. Facade colours and bays are estimates.
box(-228.5,ly(828),17,1.2,1.7,9.7,bronze,glass,slate);
for(let i=0;i<6;i++){
 const x=-228.2+3.28*i;
 box(x-.36,-220.35,.82,.9,1.45,10.4,cream,cream,ochre,bronze);
 box(x-.59,-220.65,1.3,1.5,11.28,.64,cream,white,mortar,grey)
}
box(-230,-222.3,20,3.6,11.92,.84,cream,cream,mortar,grey);
box(-224.1,-222.6,8.2,.85,13.34,2.9,cream,bronze,shadeWall,bronze);
for(let k=0;k<3;k++)for(let i=0;i<3;i++)line([-223.3+k*2.35,-221.6,14+i*.57],[-222.2+k*2.35,-221.6,14+i*.57],ridge);
