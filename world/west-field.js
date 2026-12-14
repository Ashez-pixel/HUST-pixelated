// Court layout inferred from the campus illustration. All dimensions are
// estimates inside the public road grid, not surveyed sports markings.
function westField(){
 const P=(x,y,z=.08)=>westPoint(x+5,y-2,z);
 const stroke=(x,y,u,v,c,z=.19)=>line(P(x,y,z),P(u,v,z),c);
 const slab=(x,y,w,h,c,z=.1,edge)=>face([P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)],c,edge);
 const oval=(cx,cy,r,d,c,z,edge)=>{
  const points=[];
  for(let i=0;i<96;i++){
   const t=(i+.5)*Math.PI/48;
   points.push(P(cx+r*Math.cos(t),cy+r*Math.sin(t)+(i<48?d:-d),z))
  }
  face(points,c,edge)
 };
 const [apron,track,mark,turf,turf2,clay,floor,net,cerulean,paint]=colors('afa996 ce6657 f3b599 628844 79984c b95b48 418069 e8dfba 4b7997 d47651');
 slab(-100,-92,201,188,apron,.04);
 for(let i=-10;i<10;i++)slab(-98,i*6-30,196,6,i%2?turf:turf2,.06);
 oval(0,0,47.4,41,track,.08,ivory);
 for(let i=1;i<=7;i++)oval(0,0,47.4-1.36*i,41,track,.08+i*.005,mark);
 oval(0,0,36.6,41,turf,.13,ivory);
 for(let i=-7;i<7;i++)slab(-32,i*7.6,64,7.6,i%2?turf:turf2,.14);
 const ring=(x,y,r,z=.19)=>{
  for(let k=0;k<32;k++){
   const pt=k=>P(x+r*Math.cos(k*Math.PI/16),y+r*Math.sin(k*Math.PI/16),z);
   line(pt(k),pt(k+1),net)
  }
 };
 function outline(x,y,w,h,z=.18){
  stroke(x,y,x+w,y,net,z);stroke(x+w,y,x+w,y+h,net,z);
  stroke(x+w,y+h,x,y+h,net,z);stroke(x,y+h,x,y,net,z)
 }
 outline(-32,-53.2,64,106.4);stroke(-32,0,32,0,ivory);ring(0,0,9);
 for(const d of [-1,1]){
  const y=53.2*d;
  outline(-19,y,38,-16*d);outline(-9,y,18,-5.5*d);
  for(const x of [-3.7,3.7])line(P(x,y),P(x,y,2.5),ivory);
  stroke(-3.7,y,3.7,y,ivory,2.5)
 }
 function court(x,y,blue){
  const c=blue?cerulean:floor;
  slab(x,y,15,28,c,.15);outline(x,y,15,28);
  stroke(x,y+14,x+15,y+14,net);ring(x+7.5,y+14,1.8);
  for(const d of [-1,1]){
   const b=y+14+d*14;
   slab(x+5,b,5,-d*5.5,paint,.16);outline(x+5,b,5,-d*5.5);
   ring(x+7.5,b-d*5.5,1.7);
   const v=b+d*.55;
   line(P(x+7.5,v),P(x+7.5,v,3.25),slate);
   stroke(x+6.5,v,x+8.5,v,white,3.25)
  }
 }
 for(const d of [-1,1]){
  const left=d<0?-100:50,y=d<0?-12:-41;
  slab(left,y,50,d<0?100:129,clay);
  for(let col=0;col<3;col++)for(let row=0;row<(d<0?2:4);row++)court(left+1.2+col*16.25,y+2.2+row*31,d>0&&row===0)
 }
 for(let col=0;col<4;col++)for(let row=0;row<2;row++){
  const x=-98+12.25*col,y=53+17*row;
  slab(x,y,10,14,floor,.15);outline(x,y,10,14);stroke(x,y+7,x+10,y+7,slate,1)
 }
}
