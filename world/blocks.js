// Extrude the actual footprint, including inner courtyards. A stable hash
// chooses only the infill palette and the unrecorded window rhythm.
const palettes=['e6d4ad b39980 c9c3ac','dcc3a0 9e7c6a bcb9ab','b9694c 8d483b c5b9a1','eee2c7 b4a692 c6c5b7','ba795a 885644 b9bba9','dbbb99 a88470 c3b4a0','d9d5bd 9c9b8b b0b7ae'].map(colors);
const panes=colors('385567 304757 456477 4c6873 688a92 425563');
function capRings(rings,z,c){
 const pp=rings.map(r=>r.map(([x,y])=>proj(x,y,z))),yy=pp.flat().map(v=>v[1]);
 const end=Math.min(H,Math.ceil(Math.max(...yy)));
 for(let j=Math.max(0,Math.ceil(Math.min(...yy)));j<end;j++){
  const cuts=[];
  for(const p of pp)for(let i=0,k=p.length-1;i<p.length;k=i++){
   const [x,y]=p[i],[a,b]=p[k];
   if((y>j)!=(b>j))cuts.push(x+(a-x)*(j-y)/(b-y))
  }
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i+=2)for(let u=Math.max(0,Math.ceil(cuts[i-1]));u<Math.min(cuts[i],W);u++)put(u,j,z,c)
 }
}
function generic(g){
 const {style,rings,levels,z,height}=g,t=z+height;
 const [front,side,cap]=palettes[style],edu=g.id==='H017',small=g.r-g.l<9||g.b-g.t<9;
 const root=edu?rgb('a6543e'):front;
 for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,y]=p[j],[a,b]=p[i],len=Math.hypot(x-a,y-b);
  if(!north&&len&&z===0)face([[x,y],[a,b],[a+height*.44,b-height*.25],[x+height*.44,y-height*.25]],rgb('608457'))
 }
 for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,y]=p[j],[a,b]=p[i],len=Math.hypot(x-a,y-b);
  if(north||!len)continue;
  const sideOn=Math.abs(b-y)>Math.abs(a-x),edge=sideOn?side:root;
  const at=(q,h)=>[x+(a-x)*q/len,y+(b-y)*q/len,z+h];
  face([[x,y,z],[a,b,z],[a,b,t],[x,y,t]],edge,slate);
  if(len<3.1)continue;
  const count=Math.max(1,Math.round(len/(3.4+style%3*.45))),step=len/count;
  for(let k=0;k<levels;k++){
   const h=1.3+k*3.65;
   if(style%2===0||!k)line(at(0,h-.25),at(len,h-.25),sideOn?grey:cap);
   for(let m=0;m<count;m++){
    const l=(m+.18)*step,r=(m+.76)*step,cc=sideOn?ink:panes[(m*23+k*7+i*11+Math.floor(m*k/4))%6];
    face([at(l,h),at(r,h),at(r,h+2.18),at(l,h+2.18)],cc);
    line(at(l,h),at(r,h),sideOn?metal:blue);
    if(!sideOn&&m%4===1&&k>0&&style===2)line(at(r,h+.5),at(r+.7,h+.5),ivory,2)
   }
  }
  line(at(0,height-.48),at(len,height-.48),sideOn?cap:ivory)
 }
 capRings(rings,t+.1,cap);
 for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,y]=p[j],[a,b]=p[i];
  line([x,y,t+.2],[a,b,t+.2],slate,2);
  line([x,y,t+.25],[a,b,t+.25],ivory)
 }
 if(!small){
  const inside=(x,y)=>pointIn(x,y,rings[0])&&!rings.slice(1).some(p=>pointIn(x,y,p));
  const hits=(x,y,w,d)=>[[0,0],[w,0],[w,d],[0,d],[w/2,d/2]].every(([u,v])=>inside(x+u,y+v));
  let first=true;
  for(let y=g.t+3;y<g.b-4;y+=12)for(let x=g.l+3;x<g.r-6;x+=12){
   if(!hits(x-1,y-1,8,6))continue;
   if(first){box(x,y,6,4,t+.3,1.85,ivory,front,side,grey);first=false}
   else if((Math.round(x+y)+style)%5===0)box(x,y,2.7,2,t+.3,1.1,white,grey,slate,grey);
   else for(let j=0;j<2;j++)line([x+3*j,y,t+.23],[x+3*j,y+4,t+.23],rgb('aaa99d'))
  }
 }
}
