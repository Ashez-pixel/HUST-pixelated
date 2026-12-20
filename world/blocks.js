// Architectural families share a footprint renderer. A local outward normal
// selects one of four elevation records, independent of the current camera.
const palettes=['e4c998 9d866b a99a84','d6b688 90755f a49682','b66b49 805144 998b78','efe0c1 a49682 b6ac96','c58660 875947 b19d88','c3b096 887766 a49a88','cfc9af 8a8577 9b9685'].map(colors);
const panes=colors('344039 353b37 4d5550 46473a 61706b 505549');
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
 const {style,rings,levels,z,height,design,step:floorH}=g,t=z+height;
 const {kind,faces,seed}=design;
 const [front,side,cap]=palettes[style],small=g.r-g.l<9||g.b-g.t<9;
 const curtain=['tech','arena','pool','tower','food','east9'].includes(kind),lab=kind==='lab';
 const warm=rgb('dac295'),trim=rgb('ead9b8'),steel=rgb('6c776d'),maroon=rgb('974531');
 if(kind==='pavilion'){pavilion(g.x,g.y);return}
 for(const p of rings){
 const sign=Math.sign(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))*(p===rings[0]?1:-1);
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,y]=p[j],[a,b]=p[i],len=Math.hypot(x-a,y-b);
  if(north||!len)continue;
  const nx=sign*(b-y),ny=sign*(x-a),f=Math.abs(nx)>Math.abs(ny)?nx>0?'E':'W':ny>0?'S':'N';
  const [pitch,balcony,tone]=faces[f],lit=f==='E'||f==='S';
  const edge=lit?front:side;
  const at=(q,h,d=0)=>[x+((a-x)*q+nx*d)/len,y+((b-y)*q+ny*d)/len,z+h];
  const band=(l,r,h,b,c,d=.12)=>face([at(l,h,d),at(r,h,d),at(r,b,d),at(l,b,d)],c);
  face([[x,y,z],[a,b,z],[a,b,t],[x,y,t]],edge,slate);
  if(len<2.9)continue;
  const rows=g.openings?.edges?.[rings.indexOf(p)+"/"+j],autoCount=Math.max(1,Math.round(len/pitch));
  const portal=j===design.edge&&p===rings[0]&&len>=8;
  const count=rows?.[0]?.length||autoCount,step=len/count,bay=Math.floor(count/2);
  const width=curtain?.92:lab?.72:kind==='utility'?.39:.59+tone*.031;
  for(let k=0;k<levels;k++){
   const row=rows?.[k],count=row?.length||autoCount,step=len/count;
   const h=k*floorH+.92,high=h+floorH*(curtain?.81:lab?.51:.66);
   if(curtain||balcony||kind==='faculty')line(at(0,h-.16),at(len,h-.16),lit?trim:cap);
   if(curtain&&!row)band(.32,len-.32,h,high,ink);
   for(let m=0;m<count;m++){
    const l=(m+(1-width)/2)*step,r=l+width*step;
    const pick=(m*17+k*29+seed+tone*31+m*k)%31;
    const cc=lit?panes[pick%6]:panes[pick%2];
    if(row?.[m]==='-')continue;
    if(row?.[m]==='L'){band(l,r,h,high,slate);continue}
    if(row?.[m]==='D'||(!row&&k===0&&portal&&Math.abs(m-bay)<(count>9?2:1))){
     band(m*step,(m+1)*step,k*floorH+.12,(k+1)*floorH,ink,.2);
     line(at(l,k*floorH+.1,.3),at(l,(k+1)*floorH,.3),metal);
     continue
    }
    if(!row&&kind==='utility'&&m%3===0)continue;
    band(l,r,h,high,nightPane(cc,seed+j*23+k*43+m*79),.17);
    line(at(l,h,.2),at(r,h,.2),lit?steel:grey);
    if(step>3.3)line(at((l+r)/2,h,.25),at((l+r)/2,high,.25),lit?metal:slate);
    if(curtain||lab)line(at(l,high-.72,.24),at(r,high-.72,.24),metal);
    if(curtain&&m%3===0)band(l-.22,l+.26,k*floorH+.2,high+.32,lit?trim:cap,.35);
    if(balcony&&k){
     band(l-.25,r+.25,h-.23,h+.52,steel,.73);
     line(at(l-.32,h+.59,.8),at(r+.32,h+.59,.8),trim);
     if(pick%6===1)line(at(l+.15,h+.86,.85),at(r-.1,h+.86,.85),maroon)
    }else if(k&&pick%7===1&&!curtain&&kind!=='utility'){
     line(at(r-.29,h+.15,.3),at(r+.53,h+.15,.3),lit?trim:cap,2)
    }
   }
  }
  if(portal&&!rows?.[0]){
   const mid=(bay+.5)*step,w=Math.min(len*.4,step*(count>9?1.55:.8)),h=floorH+.23;
   const l=mid-w,r=mid+w;
   const c=kind==='food'?maroon:lit?trim:cap;
   face([at(l,h),at(r,h),at(r,h,2.1),at(l,h,2.1)],c,slate);
   band(l,r,h-.56,h,c,2.1);
   for(const q of [l+.25,r-.25])line(at(q,0,1.7),at(q,h,1.7),lit?trim:cap,2);
   if(kind==='faculty'||kind==='tech'||kind==='east9'){
    band(l+.1,r-.1,h+.22,h+1.53,maroon,.4);
    for(let q=l+.6;q<r-.5;q+=1.38)line(at(q,h+.9,.46),at(q+.52,h+.9,.46),ivory)
   }
  }
  line(at(0,height-.48),at(len,height-.48),lit?trim:cap)
 }
 }
 if(g.roof)return aerialRoof(g,t);
 capRings(rings,t+.1,cap);
 for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [x,y]=p[j],[a,b]=p[i];
  line([x,y,t+.2],[a,b,t+.2],slate,2);
  line([x,y,t+.25],[a,b,t+.25],ivory)
 }
 if(!small&&!["pool","arena","museum"].includes(kind)){
  const inside=(x,y)=>pointIn(x,y,rings[0])&&!rings.slice(1).some(p=>pointIn(x,y,p));
  const hits=(x,y,w,d)=>[[0,0],[w,0],[w,d],[0,d],[w/2,d/2]].every(([u,v])=>inside(x+u,y+v));
  let first=true;
  for(let y=g.t+3;y<g.b-4;y+=12)for(let x=g.l+3;x<g.r-6;x+=12){
   if(!hits(x-1,y-1,8,6))continue;
   if(lab||kind==='tech'){for(let i=0;i<2;i++)box(x+i*3,y,2.2,4,t+.3,.72,steel,grey,slate,grey)}
   else if(first){box(x,y,6,4,t+.3,1.85,ivory,front,side,grey);first=false}
   else if((Math.round(x+y)+style)%5===0)box(x,y,2.7,2,t+.3,1.1,white,grey,slate,grey);
   else for(let j=0;j<2;j++)line([x+3*j,y,t+.23],[x+3*j,y+4,t+.23],rgb('aaa99d'))
  }
 }
 if(kind==='arena'||kind==='pool')sportsRoof(g,t);
 if(kind==='museum')museum(t);
 if(kind==='east9'){
  for(const [x,y] of [[1222,-590],[1218,-551],[1216,-508]]){
   for(let j=0;j<4;j++)box(x,y+j*4,7,3.7,t+.3,.4,steel,slate,grey,grey)
  }
 }
}
function pavilion(x,y){
 const pt=(i,r,h)=>[x+Math.cos(i*Math.PI/3)*r,y+Math.sin(i*Math.PI/3)*r,h];
 const red=rgb('973f2d');
 face(Array.from({length:6},(_,i)=>pt(i,6,1.1)),concrete,ivory);
 for(let j=0;j<6;j++){
  line(pt(j,4.9,1),pt(j,4.9,6.8),red,3);
  line(pt(j,5.3,2.1),pt(j+1,5.3,2.1),red,2);
  face([pt(j,7,6),pt(j+1,7,6),pt(0,0,11)],j%3?rgb('465447'):rgb('5b6248'),ink);
  line(pt(0,0,11),pt(j,7.4,6.7),rgb('bc9963'));
  line(pt(j,7.1,6.1),pt(j+1,7.1,6.1),rust,2)
 }
 line(pt(0,0,11),pt(0,0,13),ivory)
}
function museum(t){
 const red=rgb('ae3523'),light=rgb('da5134');
 for(let k=0;k<4;k++){
  const y=-195+k*4.15;
  face([[-92,y,t+.4],[33,y,t+.4],[33,y+4,t+2.4],[-92,y+4,t+2.4]],rgb('847568'),grey);
  if(south)face([[-92,y+4,t+.36],[33,y+4,t+.36],[33,y+4,t+2.4],[-92,y+4,t+2.4]],glass,metal)
 }
 box(-20,-179,22,2,0,9.2,grey,glass,slate);
 for(let i=0;i<5;i++){
  const y=-181+i*1.8;
  for(const d of [-1,1]){
   const x=-9+15*d;
   box(x-.35,y,.7,.7,0,11,red,red,red,red);
   line([x,y,11],[-9,y,15.7],light,3)
  }
 }
 for(const d of [-1,1])for(let k=0;k<4;k++){
  const x=-9+d*(3.75*k);
  line([x,-181,15.7-1.18*k],[x,-173.8,15.7-1.18*k],red,2)
 }
 for(let i=0;i<=10;i++)line([-19+i*2,-176.7,.1],[-19+i*2,-176.7,9],metal);
 if(south){disk(-9,-176.6,4,4,ivory,10.8);disk(-9,-176.6,3,3,rust,11)}
}
function sportsRoof(g,t){
 const pool=g.design.kind==='pool',h=pool?4.2:10,cx=g.x,cy=g.y,rx=(g.r-g.l)/2,ry=(g.b-g.t)/2;
 const tin=colors('a09e91 aaa99f bdbbac cbc9ba d6d3bf dddbc9');
 if(pool){
  const z=u=>t+1.3+h*(.5+.5*Math.cos((u+.14)*Math.PI*3));
  for(let i=0;i<32;i++){
   const a=i/32,b=(i+1)/32,x=g.l+2*rx*a,u=g.l+2*rx*b;
   face([[x,g.t,z(a)],[u,g.t,z(b)],[u,g.b,z(b)],[x,g.b,z(a)]],tin[Math.round(2.5+2*Math.sin(a*9.42))],grey);
   const y=south?g.b:g.t;
   face([[x,y,t+.3],[u,y,t+.3],[u,y,z(b)],[x,y,z(a)]],metal,grey);
   if(i%4===2)for(const d of [-1,1]){
    line([x,y,0],[x,y,t*.58],ivory,2);line([x,y,t*.58],[x+d*3.3,y,z(a)],ivory,2)
   }
  }
 }else{
  const pt=(k,r)=>[cx+Math.cos(k*Math.PI/36)*r*rx,cy+Math.sin(k*Math.PI/36)*r*ry,t+.6+h*(1-r*r)];
  for(let i=0;i<72;i++)for(let j=0;j<9;j++){
   const a=j/9,b=(j+1)/9;
   const color=(j===3||j===5)&&i%6!==0?metal:tin[Math.round(2.5+2*b*Math.cos(i*Math.PI/36-.7))];
   face([pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b)],color);
   if(i%3===0)line(pt(i,a),pt(i,b),ivory);
   if(j===8)line(pt(i,b),pt(i+1,b),white,2)
  }
  box(cx-21,g.b-3,42,7,6,1.2,ivory,rust,slate,grey)
 }
}
