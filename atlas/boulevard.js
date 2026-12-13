// Only the way centre lines are OSM geometry. Stop bars, island edges and lane
// widths are reconstruction parameters, not measurements of the painted lines.
const roadIndex=new Map(plan.highways.map(r=>[r.way,r]));
const junction=[1011.6,1678.1],phi=.102,cs=Math.cos(phi),sn=Math.sin(phi);
function nearGate(x,y){
 const a=(x-junction[0])/metre,b=(y-junction[1])/metre;
 return [cs*a+sn*b,242+cs*b-sn*a]
}
function toGrid(x,y){return [junction[0]+metre*(cs*x-sn*(y-242)),junction[1]+metre*(sn*x+cs*(y-242))]}
function chainRoad(list){
 const p=[];
 for(const i of list){const a=roadIndex.get(Math.abs(i)).p;p.push(...(i<0?a.slice().reverse():a))}
 return p
}
const westbound=chainRoad([-149568904,-1272181568,-1272181567,-1272181564,-1272181563,-1571296060,-231528669,-1577914039,-149575844,-235797270]);
const eastbound=chainRoad([1272181573,1272181574,149568886,1272181566,1272181565,170305300,488424592,1272960862,1272960863,488424593,1593416003,492711268,1592950713,149575840,1272960900]);
function axisY(x,p){
 for(let j=1;j<p.length;j++){
  const [a,b]=p[j-1],[u,v]=p[j];if(x<=u&&u>a)return b+(x-a)*(v-b)/(u-a)
 }
 return p.at(-1)[1]
}
function roadProfile(x){
 const a=axisY(x,westbound),b=axisY(x,eastbound);
 if(x<582)return [3,3,'地面辅路 · 通道另计'];
 if(x<950)return [5,5,'医院段双向十车道 · 过渡位置估绘'];
 if(x<1012)return [5,3,'西进口右转另设两股 · 其余估绘'];
 if(x<1542)return [2,3,'西行 OSM 标注 2 股 · 东行待核'];
 if(x<2120)return [2,2,'地面与跨线桥分层 · 部分车道待核'];
 return [3,3,'东段车道数待核']
}
// Move from OSM network nodes to carriageway centres. The eastbound outer
// pair starts at +1.5 lane pitches. Southbound outer lanes end at -1 pitch.
const slipWest=roadIndex.get(112158659).p.map(([x,y],i)=>{
 const [a,b]=[[-.38,3.70],[-.55,2.65],[-.5,1.65],[-.3,.5],[-.65,0],[-1.55,0],[-2.44,-.29],[-2.56,-.34]][i];
 return [x+a,y+b]
});
const slipEast=roadIndex.get(112941894).p.map(([x,y],i)=>{
 const [a,b]=[[3.83,.43],[1.66,1.03],[.4,.6],[0,.5],[0,.58],[.45,1.38],[.25,2.32],[-.26,2.65]][i];
 return [x+a,y+b]
});
function distanceToWay(x,y,p){
 let d=1e6;
 for(let i=1;i<p.length;i++){
  const [a,b]=p[i-1],dx=p[i][0]-a,dy=p[i][1]-b;
  const s=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
  d=Math.min(d,Math.hypot(x-a-s*dx,y-b-s*dy))
 }
 return d
}
const islandShapes=[
 [[976,1686],[990.5,1687],[989,1694],[984,1690.5]],
 [[993.4,1699],[997.3,1699.4],[996,1705.8]],
 [[1027,1691],[1040,1693],[1033,1696],[1028,1700],[1025,1698]],
 [[1018.1,1701],[1021,1701.5],[1016.9,1712]],
 [[1788,1753],[1805,1742],[1804,1754]],
 [[1829,1742],[1845,1752],[1827,1750]],
 [[1821,1780],[1839,1782],[1821,1798]],
 [[1780,1777],[1804,1779],[1802,1797]]
];
const signalPoints=plan.signals.filter(([x,y])=>Math.abs(y-(axisY(x,eastbound)+axisY(x,westbound))*.5)<48);
const roadCache=[];
function roadPaint(detail,D=1){
 const slot=detail?D:0;
 if(roadCache[slot])return roadCache[slot];
 const S=detail?3*D:1,X=detail?400:0,Y=detail?1560:0,B=detail?3450*D:U,A=detail?1050*D:V;
 const data=new Uint32Array(A*B),layers=new Uint8Array(A*B);
 const C=s=>{let c=parseInt(s,16);return (0xff000000|(c&255)<<16|c&65280|c>>>16)>>>0};
 const [edge,curb,road,white,gold,hedge,bright,teal,steel,asphalt,cream,red,shadow]=
 '495656 d1c4a9 737e86 fff3cf f7c758 477749 88ac54 589f91 435162 66727c e5d9bb ac6950 3d5657'.split(' ').map(C);
 let layer=0;
 function stroke(p,width,c,offset=0,dash=0,filter=null){
  let length=0;
  for(let j=1;j<p.length;j++){
   let [x,y]=p[j-1],[u,v]=p[j],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);if(!d)continue;
   dx/=d;dy/=d;x-=dy*offset;y+=dx*offset;
   let r=Math.max(width*.5,.52/S);
   const ax=(x-X)*S,ay=(y-Y)*S,bx=ax+dx*d*S,by=ay+dy*d*S;
   const a0=Math.max(0,Math.floor(Math.min(ax,bx)-r*S)),a1=Math.min(B-1,Math.ceil(Math.max(ax,bx)+r*S)),
    b0=Math.max(0,Math.floor(Math.min(ay,by)-r*S)),b1=Math.min(A-1,Math.ceil(Math.max(ay,by)+r*S));
   for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){
    const along=(a-ax)*dx+(b-ay)*dy,across=(b-ay)*dx-(a-ax)*dy;
    if(across*across+Math.max(0,-along,along-d*S)**2>(r*S)**2)continue;
    if(dash&&(length+along/S)%dash>dash*.48)continue;
    const k=b*B+a;
    if(layers[k]>layer||filter&&!filter(a/S+X,b/S+Y))continue;
    data[k]=c;layers[k]=layer
   }
   length+=d
  }
 }
 function poly(p,c){
  const pts=p.map(([x,y])=>[(x-X)*S,(y-Y)*S]);
  for(let b=Math.max(0,Math.floor(Math.min(...pts.map(q=>q[1]))));b<=Math.min(A-1,Math.max(...pts.map(q=>q[1])));b++){
   const xs=[];
   for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [x,y]=pts[i],[u,v]=pts[j];if((b>y)!=(b>v))xs.push(x+(u-x)*(b-y)/(v-y))
   }
   xs.sort((a,b)=>a-b);
   for(let i=1;i<xs.length;i+=2)for(let a=Math.max(0,Math.ceil(xs[i-1]));a<Math.min(xs[i],B);a++){
    let k=b*B+a;if(layers[k]<=layer){data[k]=c;layers[k]=layer}
   }
  }
 }
 const upper=axisY,apron=[];
 for(let x=375;x<=2692;x+=2)apron.push([x,upper(x,westbound)-10]);
 for(let x=2692;x>=375;x-=2)apron.push([x,upper(x,eastbound)+10]);
 poly(apron,curb);
 // Centre strips are interrupted at junctions and the borrowed-turn pockets.
 const cuts=[[478,511],[690,733],[751,779],[918,1070],[1278,1292],[1430,1471],[1760,1860],[2382,2415]];
 function clear(x){return !cuts.some(([a,b])=>a<x&&x<b)}
 for(let a=375;a<=2692;a+=2){
  const b=Math.min(2692,a+2),m=(upper(a,westbound)+upper(a,eastbound))*.5;
  const n=(upper(b,westbound)+upper(b,eastbound))*.5;
  const top=upper(a,westbound),bottom=upper(a,eastbound);
  if(clear(a)){
   const wide=Math.max(1,Math.min(9,bottom-top-12.8));
   stroke([[a,m],[b,n]],wide+1.1,edge);
   stroke([[a,m],[b,n]],wide,wide<1.2?gold:hedge);
   if(wide>2)stroke([[a,m],[b,n]],wide-.9,bright)
  }else stroke([[a,m],[b,n]],Math.max(2,bottom-top),road);
 }
 const lines=[];
 for(let side=0;side<2;side++){
  const path=side?eastbound:westbound;
  for(const [a,b]of [[375,582],[582,950],[950,1012],[1012,1542],[1542,2120],[2120,2692]]){
   const p=[[a,upper(a,path)],...path.filter(t=>t[0]>a&&t[0]<b),[b,upper(b,path)]];
   let count=roadProfile((a+b)/2)[side];
   const spacing=count===5?2.48:2.67;
   if(side&&a===950){
    p[0]=[948.82,1677.63-2.48];
    p.splice(1,0,[961,1676.82],[972,1678.92]);
   }
   lines.push({p,count,spacing,main:true})
  }
 }
 for(const r of plan.highways){
  const {kind,way,name,p}=r;
  if(name==='珞喻路'||name==='珞喻东路'||['footway','steps','path','tram'].includes(kind))continue;
  if([779744303,1033446486,1592500495,1593939020,1593939034,607689470,1272181560,170305302,698525112].includes(way))continue;
  if(!['trunk','trunk_link','primary','secondary','tertiary'].includes(kind))continue;
  const count=way===112158659?2:way===1272181561||way===1272181559?4:r.lanes||(name==='光谷珞喻路通道'?3:name==='关山大道'?4:kind==='trunk_link'?1:kind==='trunk'?3:2);
  lines.push({p:way===112158659?slipWest:way===112941894?slipEast:p,count,spacing:2.58,way,layer:Math.max(0,r.layer),link:kind==='trunk_link'||name==='关山大道'})
 }
 function clip(x,y){return x>=370&&x<=2698&&y>=493&&y<Math.min(1910,upper(x,eastbound)+84)}
 function markable(x,y){return clip(x,y)&&![495,710,1011,1447,1815,2398].some(a=>Math.abs(a-x)<(a===1011?15:9))}
 for(layer=0;layer<=2;layer++){
  const part=lines.filter(t=>(t.layer||0)===layer);
  for(const {p,count,spacing}of part){
   if(layer)stroke(p,count*spacing+4.8,shadow,2,0,clip);
   stroke(p,count*spacing+2.4,edge,0,0,clip);
   stroke(p,count*spacing+1.5,cream,0,0,clip)
  }
  for(const {p,count,spacing}of part)stroke(p,count*spacing,layer?asphalt:road,0,0,clip);
  for(const {p,count,spacing,main,way} of part){
   for(let j=1;j<count;j++)stroke(p,detail?.36:.25,detail?white:C('b6bdaf'),(j-count*.5)*spacing,detail?7.6:10.2,main?markable:clip);
   if(main&&detail)for(let j of [-1,1])stroke(p,.28,white,j*(count*spacing*.5-.2),0,markable);
  }
  if(layer)continue;
  // Keep the merge lines clear where the OSM link rejoins its parent.
  stroke(slipWest,5.22,road);stroke(slipWest,.42,white,0,5.8);
  stroke(slipEast,2.62,road);
  // Align the three arms before drawing the crosswalks and turn islands.
  poly([[994,1669],[1027,1672],[1025,1692],[1019,1703],[1000,1701],[994,1686]],road);
  poly([[993,1652],[1032,1656],[1031,1669],[993,1665]],curb);
  stroke([[1003,1686],[1000,1713]],.5,gold);
  stroke([[1009,1697],[1005,1742]],1.6,edge);
  stroke([[1009,1697],[1005,1742]],.9,bright);
  // Segregated tram alignment, based on ways 1272176567 and 1272176568.
  for(const r of plan.highways.filter(r=>r.kind==='tram')){
   stroke(r.p,3.5,steel,0,0,clip);stroke(r.p,2.7,curb,0,0,clip);
   for(const d of [-.68,.68])stroke(r.p,.34,steel,d,0,clip)
  }
  // Short paved landings keep the diagonal zebra crossings off the grass.
  poly([[1030,1707],[1038,1704],[1043,1709],[1034,1716]],curb);
  poly([[979,1698],[984,1695],[989,1702],[981,1705]],curb);
  // The gore at each free right turn is modelled separately from the median.
  for(const p of islandShapes){
   poly(p,cream);stroke([...p,p[0]],.56,white);
   const u=p.reduce((a,t)=>a+t[0]/p.length,0),v=p.reduce((a,t)=>a+t[1]/p.length,0);
   poly(p.map(([x,y])=>[u+(x-u)*.65,v+(y-v)*.65]),bright)
  }
  for(const [p,q]of [[[920,1669],[980,1675]],[[1042,1681],[1087,1686]]]){
   stroke([p,q],2.4,asphalt);stroke([p,q],.24,gold,-1.22);stroke([p,q],.25,white,1.21,3)
  }
  // Refuge surfaces and four mapped pedestrian crossings around the T.
  for(const [x,y]of [[994.4,1675.9],[1026.8,1679.9],[1009.1,1694.9],[1448,1725]]){
   stroke([[x-3.9,y-.4],[x+3.9,y+.4]],2.2,cream)
  }
  const cross=(p,cycle=false)=>{
   for(let j=1;j<p.length;j++){
    const [x,y]=p[j-1],[u,v]=p[j],d=Math.hypot(u-x,v-y);if(!d)continue;
    const a=(u-x)/d,b=(v-y)/d;
    if(cycle)stroke([p[j-1],p[j]],3.18,teal,4.18);
    for(let t=.45;t<d;t+=1.16){
     const xx=x+t*a,yy=y+t*b;
     stroke([[xx-2*b,yy+2*a],[xx+2*b,yy-2*a]],.52,white)
    }
   }
  };
  for(const i of [1023980856,1023980857,1023980858,1272960861,1012150637]){
   if(roadIndex.has(i)){
    const walk=roadIndex.get(i).p.slice();
    if(i===1023980858)walk.splice(-2,2,[988.6,1693.4],[983.4,1699.8]);
    cross(walk,i===1023980856||i===1023980858)
   }
  }
  for(const p of [[[987,1676],[986,1686]],[[1034,1669],[1033,1677]],[[1010,1701],[1018,1702]]])stroke(p,.67,white);
  function arrow(x,y,angle){
   let a=Math.cos(angle),b=Math.sin(angle);
   const pt=(u,v)=>[x+u*a-v*b,y+u*b+v*a];
   stroke([pt(-2.2,0),pt(1.65,0)],.49,white);
   poly([pt(2.7,0),pt(.7,-.93),pt(.7,.93)],white)
  }
  if(detail){
   for(const s of [-2,-1,0,1,2])arrow(940,upper(940,eastbound)+s*2.48,phi);
   for(const s of [-1,0,1])arrow(975,upper(975,eastbound)-.98+s*2.67,phi);
   for(const x of [1046,1083])for(const s of [-1,1])arrow(x,upper(x,westbound)+s*1.29,phi+Math.PI);
   for(const d of [-1,1])arrow(978+d*.88,1691.3-d*1.08,.69);
   for(const x of [1008,1010.5,1013,1015.5])arrow(x,1719+.1*(x-1010),phi-Math.PI/2);
   for(let k=0;k<9;k++){
    const x=1034+k*1.8,y=1671+k*.2;
    stroke([[x,y],[x+1.8,y+1.7]],.4,white);
   }
   // Waiting bays and the break in the median precede the stop line.
   arrow(969,1674,phi);arrow(1057,1682.5,phi+Math.PI);
   for(const [x,y]of [[987,1673],[1034,1679],[1018,1703]])stroke([[x-1,y],[x+1,y+.2]],.45,gold)
  }
 }
 for(const r of plan.highways)if(r.layer>0&&['path','footway','steps'].includes(r.kind)&&r.p.some(([x,y])=>x>2100&&y>1770)){
  stroke(r.p,3.4,steel);stroke(r.p,2.3,cream)
 }
 return roadCache[slot]={data,layers,B,A,X,Y,S}
}
