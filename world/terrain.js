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
 for(const g of plan.water)polygon(g,land,4);
 const arena=[[-710,-253,57,92],[573,-25,54,93],[1655,-524,52,90],[1491,-972,49,79]];
 for(const [x,y,w,d] of arena)patch(x-w-3,y-d-3,w*2+6,d*2+6,mask,1);
 const roads=[], forest=[], lamps=[],walls=[];
 for(const [width,p] of plan.routes)for(let i=1;i<p.length;i++){
  let [x,y]=p[i-1],[a,b]=p[i],len=Math.abs(x-a)+Math.abs(y-b);
  if(!len)continue;
  if(x>a||y>b){[x,a]=[a,x];[y,b]=[b,y]}
  const r=width>=5?Math.ceil(width*.82):width===4?2:1;
  roads.push({x,y,a,b,w:width,r,len});
 }
 // Two passes so paving does not cut through an adjoining road.
 for(const outer of [true,false])for(const {x,y,a,b,w,r} of roads){
  const g=r+(outer?2:0);
  for(let j=Math.max(-1830,Math.round(y)-g);j<=Math.min(490,Math.round(b)+g);j++)
   for(let i=Math.max(-1370,Math.round(x)-g);i<=Math.min(2460,Math.round(a)+g);i++){
    const k=ix(i,j);
    if(land[k])land[k]=Math.max(land[k],outer?5:w<4?6:w<5?7:8);
   }
 }
 for(let j=-1740;j< -450;j++)for(let i=-1260;i<2200;i++){
  const k=ix(i,j);if(!land[k])continue;
  alt[k]=hill(1031+metre*(C*i-S*j),1481+metre*(S*i+C*j))
 }
 const units=plan.units.map((u,index)=>{
  const p=u.rings[0],X=p.map(t=>t[0]),Y=p.map(t=>t[1]),l=Math.min(...X),r=Math.max(...X),t=Math.min(...Y),b=Math.max(...Y);
  const x=(l+r)/2,y=(b+t)/2,{style,levels,kind}=u.design;
  const step=({arena:5.4,pool:5.5,food:4.7,hall:5.6,dorm:3.25,home:3.25,utility:3,lab:4.6,museum:4.65})[kind]||3.65;
  polygon(u.rings,mask,1);
  return {...u,x,y,l,r,t,b,levels,style,step,z:alt[ix(x,y)],height:levels*step+1}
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
 for(const {x,y,a,b,w,r,len} of roads)if(w>=4&&len>=9){
  const dx=+(x!==a),dy=1-dx;
  for(const d of [-1,1]){
   for(let t=5+rnd()*4;t<len-2;t+=10+rnd()*3){
    const u=x+t*dx+d*dy*(r+4),v=y+t*dy+d*dx*(r+4);
    if(w>=5)plant(u,v,'plane',13+6*rnd(),6.3+2.4*rnd());
    else if(rnd()<.65)plant(u,v,'broad',9+6*rnd(),4.3+2.4*rnd());
   }
   if(w>4)for(let t=16;t<len-4;t+=38){
    const u=x+t*dx+d*dy*(r+1.5),v=y+t*dy+d*dx*(r+1.5);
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
 return {units,forest:applySurvey(forest,PLANTING,alt,ix),lamps,arena,roads,walls,ix,M,land,alt}
}
const U=2944,V=1962;
