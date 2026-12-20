// All views rasterise the same geometry. W,H and offsets describe a tile in
// absolute A pixels. A change of zoom never selects different building art.
function render(world,dir,vegetation,left,top,W,H,night=false){
 const spots=[];
 function glow(x,y,z,rx,ry,r,g,b,limit,point=false){
  if(!night)return;
  const [u,v]=proj(x,y,z);spots.push([u,v,rx,ry,r,g,b,limit*100,point])
 }
 function nightPane(color,key){
  if(!night)return color;
  let v=Math.imul(Math.floor(key)^0xa26d,0x45d9f3b)>>>0;
  v=Math.imul(v^(v>>>16),0x45d9f3b)>>>0;
  return v%11<3?(v%4===1?LIT_COOL:LIT_WARM):color
 }
 const north=dir===4,D=1,pixels=new Uint32Array(W*H),depth=new Int16Array(W*H);
 const {land,alt,ix,M,arena,units,forest,lamps,roads,walls}=world;
 const proj=(x,y,z=0)=>{
  let u=x,v=y;
  if(dir===1){u=y;v=-x}else if(dir===2){u=-x;v=-y}else if(dir===3){u=-y;v=x}
  return north?[2*x-left,2*y-top,z]:[2*(u+v)-left,v-u-z*2.5-top,z];
 };
 const visible=(x,y,r,h=0)=>{
  const [u,v]=proj(x,y);
  return u+r>=0&&u-r<W&&v+r>=0&&v-r-h*2.5<H
 };
 let seed=672;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)];
 const south=dir===0||dir===3,west=dir===0||dir===1;

 function put(x,y,z,c){
  x=Math.floor(x+.5000001);y=Math.floor(y+.5000001);
  if(x<0||y<0||x>=W||y>=H)return;
  const k=y*W+x,d=Math.floor(100*z+.5000001);
  if(depth[k]<=d){pixels[k]=c;depth[k]=d}
 }
 function stamp(x,y,z,c){put(x,y,z,c)}
 function line(a,b,c,th=1){
  const [x,y,z]=proj(...a),[u,v,h]=proj(...b),n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))-1e-7)||1;
  for(let i=0;i<=n;i++){
    const t=i/n;
    for(let j=0;j<th;j++)put(x+(u-x)*t,y+(v-y)*t+j,z+(h-z)*t+.03,c);
  }
}
function face(points,c,edge){
  const p=points.map(q=>proj(...q));
  let lo=Math.ceil(Math.min(...p.map(q=>q[1]))),hi=Math.max(...p.map(q=>q[1]));
  for(let y=Math.max(0,lo);y<Math.min(H,hi);y++){
    let l=Infinity,r=-Infinity,h=0,k=0;
    for(let i=0;i<p.length;i++){
      const [x1,y1,z1]=p[i],[x2,y2,z2]=p[(i+1)%p.length];
      if(y<Math.min(y1,y2)||y>=Math.max(y1,y2))continue;
      const t=(y-y1)/(y2-y1),x=x1+t*(x2-x1),z=z1+t*(z2-z1);
      if(x<l){l=x;h=z} if(x>r){r=x;k=z}
    }
    for(let x=Math.max(0,Math.ceil(l-1e-7));x<=r+1e-7&&x<W;x++)put(x,y,h+(k-h)*(x-l)/(r-l||1),c);
  }
  if(edge)for(let i=0;i<points.length;i++)line(points[i],points[(i+1)%points.length],edge);
}
function rect(x,y,w,d,c,z=0,edge){
  face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,edge);
}

 function box(x,y,w,d,z,h,cap,front,side,edge=ink){
  const a=south?y+d:y,b=west?x:x+w,t=z+h;
  if(!north){
   face([[x,a,z],[x+w,a,z],[x+w,a,t],[x,a,t]],front,edge);
   face([[b,y,z],[b,y+d,z],[b,y+d,t],[b,y,t]],side,edge);
  }
  rect(x,y,w,d,cap,t,edge)
 }
 function pad(x,y,w,d,c=pave){rect(x,y,w,d,c,0,rgb('a79983'))}

 function disk(x,y,a,b,c,z=0){
  const [u,v]=proj(x,y,z);a*=D;b*=D;
  for(let j=-b;j<=b;j++){
    const dx=Math.round(a*Math.sqrt(1-j*j/(b*b)));
    for(let i=-dx;i<=dx;i++)put(u+i,v+j,z,c);
  }
}

 const concrete=rgb('bfad91'),darkGrass=rgb('70793b');
 const colorsByLand=colors('000000 90964d 7d8841 556632 4e756d bfae95 cab899 8f8676 796f65');
 const meadow=colors('939b50 98a052 939b51 a0a553 8d944b 808b44'),pool=colors('416960 426963 466c67 668c76 85a993');
 const full=roadPaint(false),fine=roadPaint(true);
 const sky=0,xa=[.25,-.25,-.25,.25,.5][dir],ya=[.25,.25,-.25,-.25,0][dir];
 const xb=[-.5,-.5,.5,.5,0][dir],yb=[.5,-.5,-.5,.5,.5][dir];
 // Follow the viewing ray below grade only inside the channel opening.
 // If it meets the bank before reaching the water, draw the retaining wall.
 const blocks=colors('c8bc97 a49779 8f846c 796e5c 655e50 50564a 3d5145 30483e');
 const stream=colors('366663 386b67 417572 518580 83aaa0 274e4d');
 function channelPixel(x,y,k){
  const drop=world.river.drop,max=drop*2.5;
  let u=x,v=y,under=false;
  if(!north)for(let i=1;i<=Math.ceil(max);i++){
   const t=Math.min(i,max);
   u=x-xb*t;v=y-yb*t;
   const cell=ix(u,v);
   if(land[cell]!==9){
    if(world.river.deck.has(cell)&&t>2){under=true;continue}
    depth[k]=-Math.round((t-.5)*40);
    const row=Math.floor((i-1)/3);
    const joint=(Math.floor(u+v*1.62)+row*2)%5===0;
    const shade=i===1?0:Math.floor((i-1)*6/max)+(i%3===0||joint?2:1);
    return blocks[Math.min(7,shade)]
   }
  }
  depth[k]=-Math.round(drop*100);
  if(under)return rgb('1c393c');
  if(!north&&land[ix(u-xb*2,v-yb*2)]!==9)return stream[5];
  const seed=Math.imul(Math.floor(u*.63),37901)^Math.imul(Math.floor(v*1.13),9037);
  const h=Math.imul(seed^(seed>>>12),0x45d9f3b)>>>3;
  return stream[(h&63)===0?4:(h&7)===1?3:(h>>>7)%3]
 }
 function sample(x,y,index){
  const a=Math.round(x),b=Math.round(y);
  if(a< -1370||a>2455||b< -1830||b>480)return sky;
  const k=ix(a,b),s=land[k];
  if(b>115||a>900||a< -700){
   const u=1031+metre*(C*x-S*y),v=1481+metre*(S*x+C*y);
   if(u>=370&&u<=2698&&v>=493&&v<1910){
    const detailed=u>=400&&u<1549&&v>1561;
    const c=detailed?fine.data[Math.round((v-fine.Y)*3)*fine.B+Math.round((u-fine.X)*3)]:full.data[Math.round(v)*full.B+Math.round(u)];
    if(c)return c;
    if(Math.abs(x)<42&&y>180&&y<255)return concrete;
    if(!s&&v>1570&&b>185&&b<242&&x>-312&&x<335)return Math.abs(x)<46?concrete:meadow[2];
    if(!s&&b>=242&&b<338&&Math.abs(x)<21+Math.max(0,300-b)**2*.012)return Math.abs(x)<21?concrete:meadow[2];
   }
  }
  if(!s)return sky;
  let n=Math.imul(a,71993)^Math.imul(b,19303);n=Math.imul(n^(n>>>12),0x45d9f3b);n^=n>>>15;
  if(s<=3){
   if(s===3)return (n&32)?meadow[5]:colorsByLand[3];
   if((n&63)===0)return meadow[(n>>>7)%6];
   return s===2?meadow[5]:meadow[((a>>5)+(b>>5)+1024)%3]
  }
  if(s===9)return channelPixel(x,y,index);
  if(s===4)return pool[(n&31)===0?4:(n>>>5)%3];
  if(s===5&&((a+b)%5===0))return concrete;
  return colorsByLand[s]
 }
 for(let j=0,k=0;j<H;j++){
  let x=xa*left+xb*(top+j),y=ya*left+yb*(top+j);
  for(let i=0;i<W;i++,x+=xa,y+=ya,k++)pixels[k]=sample(x,y,k)
 }
 if(!north){
  const corners=[[left,top],[left+W,top],[left,top+H+360],[left+W,top+H+360]].map(([x,y])=>unproject(x,y,dir));
  const xx=corners.map(t=>t[0]),yy=corners.map(t=>t[1]),l=Math.max(-1300,Math.floor(Math.min(...xx))-4),r=Math.min(2290,Math.max(...xx)+4);
  const low=Math.max(-1740,Math.floor(Math.min(...yy))-4),high=Math.min(-450,Math.max(...yy)+4);
  for(let j=low;j<=high;j++)for(let i=l;i<=r;i++){
   const k=ix(i,j),z=alt[k];if(!z)continue;
   const [u,v]=proj(i,j,z);
   if(u< -3||u>W+3||v< -16||v>H)continue;
   const c=sample(i,j);
   for(let a=-2;a<2;a++)for(let b=-1;b<=4;b++)put(u+a,v+b,z,c)
  }
 }
 for(const {x,y,dx,dy,start,end,r} of world.river?.bridges||[]){
  if(!visible(x+dx*start,y+dy*start,(end-start+10)*3))continue;
  for(const side of [-1,1]){
   const pt=(t,z)=>[x+t*dx-dy*side*(r+1.5),y+t*dy+dx*side*(r+1.5),z];
   line(pt(start,.12),pt(end,.12),grey,2);
   for(let i=start;i<=end;i+=3)line(pt(i,0),pt(i,1.16),slate);
   line(pt(start,1.16),pt(end,1.16),ivory)
  }
 }
 for(const {x,y,a,b,w,len,r,dx,dy} of roads){
  if(w<5||len<24||!visible((x+a)/2,(y+b)/2,len*1.42+8))continue;

  for(let i=8;i<len-6;i+=10){
   const u=x+dx*i,v=y+dy*i;
   if(land[ix(u,v)]===8)line([u,v,alt[ix(u,v)]],[u+dx*4,v+dy*4,alt[ix(u+dx*4,v+dy*4)]],ivory);
  }
 }
 for(const [a,b,x,y] of walls)if(visible(a,b,14,145)){
  const z=alt[ix(a,b)]||0;
  line([a,b,z],[x,y,z],slate,2);line([a,b,z+1.5],[x,y,z+1.5],ivory,2);
  line([a,b,z],[a,b,z+2],grey)
 }
 function stadium(x,y,a,b){

  for(let j=0;j<15;j++){
    let R=a+4-j,pts=[];
    for(let k=0;k<80;k++){
      const t=(k+.5)*Math.PI/40;
      pts.push([x+R*Math.cos(t),y+R*Math.sin(t)+(k<40?b-a:a-b)]);
    }
    face(pts,j<3?concrete:j<14?rgb('ae5d49'):darkGrass,j>3&&j%2?rgb('f7c3a0'):undefined);
  }
  for(let i=-6;i<6;i++)rect(x-31,y+8*i,62,8,i%2?rgb('7c8b45'):rgb('90994c'));
  rect(x-31,y-48,62,96,darkGrass,0,ivory);
  for(let k=-5;k<=5;k+=2)rect(x-30,y+k*8,60,8,rgb('889046'));
  line([x-31,y],[x+31,y],ivory);
  for(let i=0;i<32;i++){
    const at=t=>[x+9*Math.cos(t*.19635),y+9*Math.sin(t*.19635)];
    line(at(i),at(i+1),ivory);
  }
  for(let d of [-1,1]){
    rect(x-18,y+d*48,36,-d*15,darkGrass,0,ivory);
    rect(x-8,y+d*48,16,-d*5,darkGrass,0,ivory);
    box(x-4,y+48*d,8,1,0,2.5,white,slate,ink,white);
  }
}

 /* CENTRAL-FIELD */
 /* WEST-FIELD */
 for(const p of arena){
  if(p[0]===-710){if(visible(p[0],p[1],460))westField()}
  else if(p[0]===573){if(visible(528,-32,460))centralField()}
  else if(visible(...p.slice(0,2),330))stadium(...p)
 }
 const tiles=colors('d17754 ce6646 bc5740 a44c3e');
function roof(x,y,w,d,z,rise,green=false){
  const gallery=x>=-255&&x<=-140&&y< -240;
  const slope=gallery?rgb('ad513c'):tile;
  x-=1;y-=1;w+=2;d+=2;
  const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+d,z],e=[x,y+d,z];
  const r=Math.min(w,d)*.38;
  const p=w>=d?[x+r,y+d/2,z+rise]:[x+w/2,y+r,z+rise];
  const q=w>=d?[x+w-r,y+d/2,z+rise]:[x+w/2,y+d-r,z+rise];
  face([a,b,...(w>=d?[q,p]:[p])],deepTile,ink);
  face([b,c,...(w>=d?[q]:[q,p])],rust,ink);
  face([e,c,...(w>=d?[q,p]:[q])],slope,ink);
  face([a,e,...(w>=d?[p]:[q,p])],rust,ink);
  const lerp=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f);
  for(let i=1;i<w;i+=1.5){
    const top=w>=d?[x+Math.max(r,Math.min(w-r,i)),y+d/2,z+rise]:q;
    const low=[x+i,y+d,z];
    if(w>=d&&i>=r&&i<w-r)line(lerp(top,low,.08),low,gallery?pick([deepTile,rust,slope]):pick(tiles));
  }
  if(w<d)for(let i=r;i<d-r;i+=1.25)line([x+w/2,y+i,z+rise],[x,y+i,z],pick([rust,deepTile,rgb('bd5036')]));
  line(e,c,ridge);line(e,w>=d?p:q,green?jade:ridge,2);line(p,q,green?jade:ridge,green?3:2);
  line(p,q,green?rgb('74ae80'):ridge);
}

 /* GENERIC */
 /* AERIAL */
 if(world.grounds)drawGrounds();
 /* DETAILS */
 /* GRADUATE */
 /* WEST */
 /* WEST-DORMS */
 for(const unit of units){
  if(unit.id==='H004'||unit.id==='W104635023'||unit.id==='H012')continue;
  if(!visible(unit.x,unit.y,unit.r-unit.l+unit.b-unit.t+105,unit.height+unit.z+12))continue;
  if(unit.graduate)drawGraduate(unit);else if(unit.west)drawWest(unit);else if(unit.parts)drawEast(unit);else generic(unit)
 }
 seed=2026;
 if(visible(-220,-270,455,40)){
  /* LIBRARY */
 }
 seed=1037;
 if(visible(0,74,530,55)){
  const trees=[],lamps=[];
  function ellipse(x,y,a,b,c,z=0){
  face(Array.from({length:72},(_,i)=>[x+a*Math.cos(i*Math.PI/36),y+b*Math.sin(i*Math.PI/36),z]),c);
}
pad(-34,17,68,171,rgb('dfd6c0'));pad(-60,10,120,11,concrete);
for(let i=-32;i<=32;i+=4)line([i,33],[i,183],rgb('cfc7b5'));
for(let j=36;j<184;j+=4)line([-33,j],[33,j],rgb('cfc7b5'));
for(let y of [35,54,88,105,172])rect(-33,y,66,.8,rgb('ae9b86'),.08);
for(let d of [-1,1]){
 for(let a of [26,30,32])rect(a*d,33,.8,140,rgb('bba893'),.07);
 rect(d*38-4,35,8,130,darkGrass);
 for(let i=0;i<12;i++){
   trees.push([38*d,39+i*11.45,'cedar',19.8+rnd()*5,6.7+rnd()*1.35]);
   if(i%2===0)lamps.push([32*d,44+i*11.45]);
 }
 for(let i=0;i<7;i++)rect(d*25-4+i*1.25,22,.65,10,ivory,.1);
}
for(let [a,c] of [[31,'a59284'],[30,'eee6d1'],[29,'bdafa0'],[27,'ded5c1'],[22,'b7a692'],[21,'ded5c1'],[16,'c8b9a6'],[15,'e8dcc6'],[4,'eee7cf']])ellipse(0,140,a,a,rgb(c),.16);
for(let [a,c] of [[11,'9b8c7b'],[10,'f8efdb'],[9,'4e763b'],[8,'78a442'],[6,'e2d3b1']])ellipse(0,70,a,a,rgb(c),.16);
for(let i=0;i<136;i++)disk(7.1*Math.sin(i),70+7.1*Math.cos(i),1,1,pick(colors('f19b33 db4930 fbc668')),1);
ellipse(0,178,22,9,ivory,.2);ellipse(0,178,21,8,darkGrass,.21);

  /* SOUTH */
 }
 /* CANOPY */
 if(vegetation){
  for(const t of forest){
   if(!visible(t.x,t.y,Math.ceil(t.r*4+6),t.z+t.h*1.2))continue;
   
   drawTree(t)
  }
 }
 for(const [x,y,kind] of lamps){
  if(!visible(x,y,night?39:10,150))continue;
  const h=kind?5.6:8,z=alt[ix(x,y)]||0;
  line([x,y,z],[x,y,z+h],slate);line([x+.38,y,z],[x+.38,y,z+h],ivory);
  if(kind){disk(x,y,2,2,ink,z+h);disk(x,y,1,1,white,z+h+.3)}
  else{line([x,y,z+h],[x+1.5,y,z+h+.6],slate);line([x+1.5,y,z+h+.45],[x+2.6,y,z+h+.45],white)}
  if(night){
   const u=x+(kind?0:2.15),t=z+h+(kind?.4:.56);
   disk(u,y,1,1,LIT_LAMP,t);
   glow(u,y,t,9,9,122,83,37,t+1,true);
   glow(u,y,z,26,13,86,60,25,z+1.2)
  }
 }
 for(const p of signalPoints){
  const [x,y]=fromGrid(p);
  line([x,y],[x,y,6],ink,2);
  box(x-.5,y-.4,1,.8,5,2.5,grey,ink,slate);
  disk(x,y,1,1,rust,7.6)
 }
 if(night)afterDark(pixels,depth,W,H,spots);
 else if(!north)illuminate(world,vegetation,pixels,depth,W,left,top,xa,xb,ya,yb);
 return {W,H,pixels,depth}
}
