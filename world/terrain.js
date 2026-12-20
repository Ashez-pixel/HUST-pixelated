// The summit and the foothill are hand controlled. No survey elevation implied.
function hill(x,y){
 if(x<400||x>1990||y>793||y<177)return 0;
 const s=Math.max(0,1-((y-(370+.184*(x-460)))/246)**2);
 const ridge=Math.sin(Math.max(0,Math.min(1,(x-420)/1530))*Math.PI);
 const taper=Math.min(1,Math.max(0,(710+(x-800)*.081-y)/125));
 return Math.round(s*s*ridge*taper*(89+27*Math.exp(-(((x-1360)/149)**2))+11*Math.sin(x*.021+y*.011)+5*Math.cos(y*.066-x*.012)));
}
// Campus axes in metres, centred on H012. Azimuth follows the building grid.
const metre=.795, angle=.101, C=Math.cos(angle), S=Math.sin(angle);
const fromGrid=([x,y])=>[((x-1031)*C+(y-1481)*S)/metre,((y-1481)*C-(x-1031)*S)/metre];
function project(x,y,z=0,dir=0){
 if(dir===4)return [2*x,2*y,z];
 const a=[x,y,-x,-y][dir], b=[y,-x,-y,x][dir];
 return [2*(a+b),b-a-z*2.5,z];
}
function unproject(u,v,dir){
 if(dir===4)return [u/2,v/2];
 const x=u/4-v/2,y=u/4+v/2;
 return [[x,y],[-y,x],[-x,-y],[y,-x]][dir];
}
const rgb=s=>{let c=parseInt(s,16);return (0xff000000|(c&255)<<16|c&65280|c>>>16)>>>0};
const colors=s=>s.split(' ').map(rgb);
const [ink,slate,ivory,white,grass,pave,road,water]=colors('393631 575149 e6d4b1 fbf0cf 8e954e b8ab91 827970 4b746d');
const [rust,tile,ridge,deepTile,jade,grey,glass,metal,blue]=colors('944636 ae5b43 e2a56f 693b31 426c56 776f60 364543 69756a 9cafa1');
function pointIn(x,y,p){
 let v=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];
  if((b>y)!=(d>y)&&x<a+(y-b)*(c-a)/(d-b))v=!v;
 }
 return v
}
function worldData(){
 const M=3850,N=2340,imax=M*N,ix=(x,y)=>(Math.round(y)+1840)*M+Math.round(x)+1380;
 const land=new Uint8Array(imax),alt=new Uint8Array(imax),mask=new Uint8Array(imax);
 const paintRange=(a,b,c,v)=>{if(a>=0&&b<imax)c.fill(v,a,b)};
 function polygon(rings,field,val){
  const yy=rings.flat().map(p=>p[1]);
  for(let y=Math.max(-1839,Math.ceil(Math.min(...yy)));y<Math.min(499,Math.max(...yy));y++){
   const cuts=[];
   for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[j],[u,v]=p[i];
    if((b>y)!=(v>y))cuts.push(Math.round(a+(u-a)*(y-b)/(v-b)));
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j+=2){
    const l=ix(Math.max(-1378,cuts[j-1]),y),r=ix(Math.min(2468,cuts[j]),y);
    if(field===land&&val!==1){for(let i=l;i<r;i++)if(land[i])land[i]=val}
    else paintRange(l,r,field,val);
   }
  }
 }
 function patch(x,y,w,d,field,v){
  for(let j=Math.round(y);j<=y+d;j++)paintRange(ix(x,j),ix(x+w,j)+1,field,v)
 }
 polygon([plan.border],land,1);
 for(const g of plan.green)polygon(g,land,2);
 polygon([plan.mountain],land,3);
 const river={...plan.river,bridges:[],deck:new Set()},channel=plan.water[river.index][0];
 plan.water.forEach((g,i)=>polygon(g,land,i===river.index?9:4));
 const arena=[[-710,-253,57,92],[573,-25,54,93],[1655,-524,52,90],[1491,-972,49,79]];
 for(const [x,y,w,d] of arena)patch(x-w-3,y-d-3,w*2+6,d*2+6,mask,1);
 const roads=[], forest=[], lamps=[],walls=[];
 for(const [width,p] of plan.routes)for(let i=1;i<p.length;i++){
  const [x,y]=p[i-1],[a,b]=p[i],len=Math.hypot(a-x,b-y);
  if(!len)continue;
  const r=width>=5?Math.ceil(width*.82):width===4?2:1;
  roads.push({x,y,a,b,w:width,r,len,dx:(a-x)/len,dy:(b-y)/len});
 }
 // Detect crossings before roads overwrite water cells. Keep the deck at grade.
 const minX=Math.min(...channel.map(p=>p[0])),maxX=Math.max(...channel.map(p=>p[0]));
 for(const road of roads){
  const {x,y,a,dx,dy,len}=road;
  if(Math.max(x,a)<minX||Math.min(x,a)>maxX)continue;
  let start=-1;
  for(let t=0;t<=Math.ceil(len);t++){
   if(t<len&&land[ix(x+dx*t,y+dy*t)]===9&&pointIn(x+dx*t,y+dy*t,channel)){
    if(start<0)start=t;
   }else if(start>=0){
    if(t-start>=4)river.bridges.push({...road,start:Math.max(0,start-1),end:Math.min(t+1,len)});
    start=-1
   }
  }
 }
 // Capsule around each surveyed centreline, with round joins and shared ends.
 for(const {x,y,a,b,w,r,len,dx,dy} of roads){
  const g=r+2,code=w<4?6:w<5?7:8;
  const left=Math.max(-1370,Math.floor(Math.min(x,a)-g)),right=Math.min(2460,Math.ceil(Math.max(x,a)+g));
  const bottom=Math.min(490,Math.ceil(Math.max(y,b)+g));
  for(let j=Math.max(-1830,Math.floor(Math.min(y,b)-g));j<=bottom;j++)
   for(let i=left;i<=right;i++){
    const u=i-x,v=j-y,t=Math.min(len,Math.max(0,u*dx+v*dy));
    const d=(u-dx*t)**2+(v-dy*t)**2;
    if(d>g*g)continue;
    const k=ix(i,j);
    if(land[k]===9)river.deck.add(k);
    if(land[k])land[k]=Math.max(land[k]===9?4:land[k],d<=r*r?code:5);
   }
 }
 for(let j=-1740;j< -450;j++)for(let i=-1260;i<2200;i++){
  const k=ix(i,j);if(!land[k]||land[k]===9)continue;
  alt[k]=hill(1031+metre*(C*i-S*j),1481+metre*(S*i+C*j))
 }
 for(const rings of plan.plantingExclusions)polygon(rings,mask,1);
 const units=plan.units.map((u,index)=>{
  const p=u.rings[0],X=p.map(t=>t[0]),Y=p.map(t=>t[1]),l=Math.min(...X),r=Math.max(...X),t=Math.min(...Y),b=Math.max(...Y);
  const x=(l+r)/2,y=(b+t)/2,{style,levels,kind}=u.design;
  const step=({arena:5.4,pool:5.5,food:4.7,hall:5.6,dorm:3.25,home:3.25,utility:3,lab:4.6,museum:4.65})[kind]||3.65;
  polygon(u.rings,mask,1);
  const parts=u.graduate?graduateMasses(u):u.west?westMasses(u):eastMasses(u);
  return {...u,x,y,l,r,t,b,levels,style,step,z:alt[ix(x,y)],parts,
          height:parts?Math.max(...parts.map(p=>p.ridge?.[0][2]??p.top)):levels*step+1}
 });
 patch(-285,-370,127,151,mask,1);
 patch(-280,-214,45,9,mask,1);
 patch(-41,9,82,179,mask,1);
 patch(-266,-222,92,56,mask,1);
 for(const p of plan.walls)for(let j=1;j<p.length;j++){
  const [a,b]=p[j-1],[x,y]=p[j],n=Math.ceil(Math.hypot(x-a,y-b)/4);
  for(let i=0;i<n;i++){
   const u=a+(x-a)*i/n,v=b+(y-b)*i/n;
   if((Math.abs(u)<50&&v>190)||plan.gates.some(([x,y])=>Math.hypot(u-x,v-y)<6)||land[ix(u,v)]>5)continue;
   walls.push([u,v,u+(x-a)/n,v+(y-b)/n]);
  }
 }
 let seed=6721;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function plant(x,y,type,h,r,force=false){
  const k=ix(x,y);
  if(!force&&(!land[k]||land[k]>3||mask[k]||mask[k-3]===1||mask[k+3]===1||mask[k+3*M]===1||mask[k-3*M]===1))return;
  if(Math.abs(x)<46&&y>170||y>180&&y>axisSouth(x)-20)return;
  const g=Math.round(r*.76);
  patch(Math.round(x)-g,Math.round(y)-g,2*g,2*g,mask,2);
  forest.push({x,y,type,h,r,z:alt[k]||0,dx:0,dy:0});
 }
 const axisSouth=x=>{const u=1031+metre*(C*x-S*240);return (axisY(u,westbound)-1481-metre*S*x)/(metre*C)};
 for(const d of [-1,1]){
  for(let j=0;j<12;j++){
   plant(d*38,39+j*11.45,'cedar',19+rnd()*4,6.9+rnd(),true);
   if(j%2===0)lamps.push([d*32,44+j*11.45,1]);
  }
  for(let j=0;j<5;j++){
   plant(-220+51*d,-212+j*10,'conifer',13+rnd()*4,4.2,true);
   plant(-220+33*d,-210+j*9,'garden',5.3,3.1,true)
  }
 }
 for(const {x,y,w,r,len,dx,dy} of roads)if(w>=4&&len>=9){

  for(const d of [-1,1]){
   for(let t=5+rnd()*4;t<len-2;t+=10+rnd()*3){
    const u=x+t*dx-d*dy*(r+4),v=y+t*dy+d*dx*(r+4);
    if(w>=5)plant(u,v,'plane',13+6*rnd(),6.3+2.4*rnd());
    else if(rnd()<.65)plant(u,v,'broad',9+6*rnd(),4.3+2.4*rnd());
   }
   if(w>4)for(let t=16;t<len-4;t+=38){
    const u=x+t*dx-d*dy*(r+1.5),v=y+t*dy+d*dx*(r+1.5);
    if(land[ix(u,v)]===5&&!mask[ix(u,v)])lamps.push([u,v,0]);
   }
  }
 }
 for(let y=-1735;y<340;y+=10)for(let x=-1290;x<2280;x+=10){
  const u=x+rnd()*8,v=y+rnd()*8,k=ix(u,v),s=land[k];if(!s||s>3||mask[k])continue;
  if(u>-292&&u< -145&&v>-354&&v< -222)continue;
  if(rnd()>(s===3?.97:s===2?.74:.33+.14*Math.cos(v*.051+u*.024)))continue;
  const big=s===3||rnd()>.22;
  plant(u,v,!big?'garden':s===3&&rnd()<.4?'camphor':'broad',big?10+rnd()*7:5+rnd()*3,big?5.2+rnd()*3.2:3)
 }
 // Preserve the cedar avenue without changing the random sequence elsewhere.
 for(const t of forest)if(t.type!=='cedar'&&Math.abs(t.x)>38&&Math.abs(t.x)<55&&t.y>33&&t.y<171){
  t.r=Math.min(t.r,Math.max(2.6,Math.abs(t.x)-44)); t.h=Math.min(t.h,13);
 }
 // Keep the photographed shopfront, crossing and lab forecourt clear.
 const planted=forest.filter(({x,y})=>!(
  (x>1668&&x<1801&&y>-681&&y< -641)||
  (x>1720&&x<1738&&y>-723&&y< -676)||
  (x>1681&&x<1734&&y>-123&&y< -94)||
  (x>1617&&x<1641&&y>-259&&y<-218)||
  (x>1538&&x<1575&&y>-246&&y< -171)
 ));
 // Modify only the west field after procedural planting to keep other IDs stable.
 const trimmed=planted.filter(t=>{
  if(t.x< -850||t.x> -550||t.y< -392||t.y> -105)return true;
  const [a,b]=westGrid(t.x,t.y);
  return a< -96||a>107||b< -95||b>94
 });
 for(let j=0;j<14;j++)for(const d of [-1,1]){
  const [x,y]=westPoint(5+d*48.8,-45+j*9.4);
  trimmed.push({x,y,z:0,type:'garden',h:5.7+j%3,r:2.45+j%5*.16,dx:0,dy:0})
 }
 return {river,units,grounds:plan.grounds,forest:applySurvey(graduateGardens(units,aerialGardens(trimmed)),PLANTING,alt,ix),lamps,arena,roads,walls,ix,M,land,alt}
}
const U=2944,V=1962;

// Apply after the seeded campus planting pass. Keep the original road trees
// outside these courtyards, the parking aisles and the athletics grounds.
function aerialGardens(trees){
 const site=plan.construction;
 const out=trees.filter(({x,y})=>!(
  (x>424&&x<631&&y>-153&&y<90&&pointIn(x,y,plan.grounds.centre.ring))||
  (x> -115&&x<45&&y> -374&&y< -283)||
  (site&&x>site[0]-1&&x<site[2]+1&&y>site[1]-1&&y<site[3]+1)||
  (x>334&&x<484&&y> -465&&y< -393)||
  (x>234&&x<298&&y> -467&&y< -396)||
  (x>504&&x<668&&y> -462&&y< -395)||
  (x>155&&x<238&&y> -344&&y< -308)
 ));
 const tree=(x,y,h=6,r=3,type='garden')=>out.push({x,y,h,r,z:0,type,dx:0,dy:0});
 for(const x of [-94,-73,-51,-29,-7,13,31]){
  for(const y of [-330,-316,-302])tree(x,y,5+(x+y+500)%3,2.5)
 }
 for(let i=0;i<7;i++)for(const y of [-367,-347])tree(-109+i*11,y,13+i%4,6+i%2,'plane');
 for(let i=0;i<13;i++)tree(-109+i*12,-286,10+i%5,5+i%2,'broad');
 for(const x of [529,542,630,647])for(const y of [-436,-423])tree(x,y);
 for(const x of [580,591])for(const y of [-440,-417])tree(x,y,5,2.5);
 for(const x of [442,449])for(const y of [-444,-430,-418])tree(x,y,8,3.6);
 for(const y of [-40,-31,-21])tree(493,y,11,5,'broad');
 for(let i=0;i<18;i++)tree(435+i*10.5,-145,10+i%4,4.3,'broad');
 for(let i=0;i<9;i++)tree(520+i*11,-131,12+i%4,5.2,'plane');
 for(let i=0;i<6;i++)tree(558+i*9,77,9+i%4,4,'broad');
 return out
}
