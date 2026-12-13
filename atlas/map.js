// Reference grid is independent of the camera. All paths in this file are
// projected from the supplied OSM extract. See extract.py for the boundary.
const plan=/* LAYOUT */;
const U=2944,V=1962,metre=.795,X0=1031,Y0=1481;
const local=(x,y)=>[(x-X0)/metre,(y-Y0)/metre];
const known=Object.fromEntries(Object.entries(plan.profiles||{}).map(([i,v])=>[i,v.name||'']));
function traceUnit(p,i){
 return {p,id:'H'+String(i+1).padStart(3,'0'),name:known[i]||'',original:i,levels:plan.profiles?.[i]?.levels}
}
function pointIn(x,y,p){
 let v=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];
  if((b>y)!=(d>y)&&x<a+(y-b)*(c-a)/(d-b))v=!v;
 }
 return v
}
function scan(rings,fn){
 let mi=Infinity,ma=-Infinity;
 for(const ring of rings)for(const p of ring){mi=Math.min(mi,p[1]);ma=Math.max(ma,p[1])}
 for(let y=Math.max(0,Math.ceil(mi));y<=Math.min(ma,V-1);y++){
  const cuts=[];
  for(const p of rings)for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[c,d]=p[j];
   if((b>y)!=(d>y))cuts.push(Math.round(a+(y-b)*(c-a)/(d-b)));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i+=2)for(let x=Math.max(0,cuts[i-1]);x<Math.min(U,cuts[i]);x++)fn(y*U+x);
 }
}
const routes=plan.roads;
const baseUnits=plan.units.map(v=>{
 const i=v.original,profile=plan.profiles[i]||{};
 return {...v,id:i!=null?'H'+String(i+1).padStart(3,'0'):'W'+v.way,
  levels:profile.levels||v.levels,name:profile.name||v.name||''}
});
// The summit and the foothill are hand controlled. No survey elevation implied.
function hill(x,y){
 if(x<400||x>1990||y>793||y<177)return 0;
 const s=Math.max(0,1-((y-(370+.184*(x-460)))/246)**2);
 const ridge=Math.sin(Math.max(0,Math.min(1,(x-420)/1530))*Math.PI);
 const taper=Math.min(1,Math.max(0,(710+(x-800)*.081-y)/125));
 return Math.round(s*s*ridge*taper*(89+27*Math.exp(-(((x-1360)/149)**2))+11*Math.sin(x*.021+y*.011)+5*Math.cos(y*.066-x*.012)));
}
function paintAtlas(north,trees,source=null){
 const W=north?U:4800,H=north?V:2310,N=U*V;
 const pixels=new Uint32Array(W*H),depth=new Uint16Array(W*H),surface=new Uint8Array(N),owner=new Uint16Array(N),alt=new Uint8Array(N);
 const rgba=s=>{const c=parseInt(s,16);return (0xff000000|(c&255)<<16|c&65280|c>>>16)>>>0};
 const palette=s=>s.split(' ').map(rgba);
 const [dark,asphalt,lane,track,earth,light,tarmac,walk,stone,brick,ink,blue,gravel,warm]=palette('2b5346 858b8c efdfb5 bb5f47 91714e f9edd4 707d81 bdb596 d6c8ab a95f45 354754 479da1 a2a391 fcc76a');
 const grass=palette('93b760 8cac58 a2bf69 9cb961 7da659 87ac57 84a958');
 const water=palette('398d96 449fa5 469fa7 67b5b0 8fcdc5');
 const roofs=palette('d6c6a7 d8ceb3 b9b7aa c4c5b8 d9bba2 b4bdba c6baaa b06647');
 const wall=palette('bb997a a78e74 917968 e1c599 caaa87 9e7d6a b49174 b86b51');
 const leaves=['254e41 366448 518349 78a34e a2ba5f','244941 315e46 43764c 639553 83af5c','235143 39744c 548f4a 79ac53 a9c55d'].map(palette);
 let seed=1037;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const project=(x,y,z=0)=>north?[x,y,z]:[x+y,1478+(y-x)*.5-z,z];
 function proj(x,y,z=0){return project(X0+x*metre,Y0+y*metre,z)}
 function put(x,y,z,c){
  const idx=y*W+x;if(x<0||x>=W||y<0||y>=H||depth[idx]>z*100)return;
  depth[idx]=z*100;pixels[idx]=c;
 }
 scan([plan.border],k=>surface[k]=1);
 scan([plan.mountain],k=>{if(surface[k])surface[k]=2});
 for(const p of plan.green)scan(p,k=>{if(surface[k])surface[k]=2});
 for(const p of plan.water)scan(p,k=>{if(surface[k])surface[k]=3});
 // Preserve the narrow inner roads, including the non-orthogonal east campus.
 function spot(x,y,r,f){
  x=Math.round(x);y=Math.round(y);
  for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(a*a+b*b<=r*r+.1){
   const k=(y+b)*U+x+a;
   if(surface[k]&&surface[k]!==3)surface[k]=f;
  }
 }
 function street(p){
  const width=p[0];
  for(let i=3;i<p.length;i+=2){
   const x=p[i-2],y=p[i-1],a=p[i]-x,b=p[i+1]-y,n=Math.ceil(Math.hypot(a,b));
   for(let j=0;j<=n;j++)spot(x+a*j/n,y+b*j/n,width>>1,width>=11?5:width>=5?4:6)
  }
 }
 for(const p of routes)street(p);
 if(source)for(const p of source.roads)street(p);
 // Avenues and the slanted forecourt are registered to the drawing.
 const forecourt=[[997,1515],[1052,1520],[1038,1644],[983,1639]];
 scan([forecourt],i=>surface[i]=7);
 const listed=source?source.units:baseUnits;
 const corridor=roadPaint(false);
 const wallSet=new Set();
 for(const p of plan.walls){
  for(let j=1;j<p.length;j++){
   const [x,y]=p[j-1],[u,v]=p[j],d=Math.ceil(Math.hypot(x-u,y-v));
   for(let a=0;a<=d;a++){
    const i=Math.round(x+(u-x)*a/d),b=Math.round(y+(v-y)*a/d);
    if(i>=970&&i<=1051&&b>1643||plan.gates.some(([q,r])=>Math.hypot(q-i,r-b)<5))continue;
    const k=b*U+i;wallSet.add(k);if(!surface[k])surface[k]=1
   }
  }
 }
 for(let k=0;k<N;k++)if(corridor.data[k])surface[k]=9;
 const units=[null];
 for(const v of listed){
  const {p,original:i}=v;
  const color=i===3?7:i===16?4:i===11?1:(Math.imul(i??units.length,1789)>>>3)%7;
  let cx=0,cy=0;
  for(const [x,y] of p[0]){cx+=x;cy+=y}
  cx/=p[0].length;cy/=p[0].length;
  const floors=v.levels||({3:7,11:7,16:3,29:4,92:5,88:4,164:5,931:1}[i]||[4,5,6,4,3,6,5][color]);
  const unit={...v,cx,cy,height:Math.round(3.5*floors),color,base:hill(cx,cy)};
  const id=units.push(unit)-1;
  scan(p,k=>{if(surface[k]&&surface[k]!==9)owner[k]=id});
 }
 // Ground is projected column by column to avoid a flat mountain silhouette.
 for(let y=0,k=0;y<V;y++)for(let x=0;x<U;x++,k++){
  if(!surface[k])continue;
  const id=owner[k];
  alt[k]=surface[k]===9?corridor.layers[k]*7:id?units[id].base:hill(x,y);
 }
 const sports=[[490,1224,47,75,-.16],[1486,1507,44,75,.096],[2382,1199,42,73,.12],[2288,832,40,63,.18]];
 const courts=new Uint32Array(N);
 for(const [cx,cy,w,h,slope] of sports){
  for(let x=cx-w-22;x<=cx+w+22;x++)for(let y=cy-h-10;y<=cy+h+10;y++){
   const a=x-cx+(y-cy)*slope,b=y-cy-(x-cx)*slope,d=Math.hypot(a,Math.max(0,Math.abs(b)-(h-w)));
   if(d>w)continue;
   let c=d>w-9?(Math.round(d*1.12)%3?track:rgba('d28a68')):grass[4];
   if(Math.abs(a)<w*.54&&Math.abs(b)<h*.58)c=(Math.floor(b/6)%2?grass[0]:grass[4]);
   if(Math.abs(a)<=w*.55&&Math.abs(b)<=h*.59&&(Math.abs(Math.abs(a)-w*.54)<.7||Math.abs(Math.abs(b)-h*.58)<.7||Math.abs(b)<.68||Math.abs(Math.hypot(a,b)-7)<.7))c=light;
   const k=y*U+x;courts[k]=c;owner[k]=0;surface[k]=8;
  }
 }
 // Small sports grounds are grouped by the visible edges of each enclosure.
 const courtBlue=rgba('468e94'),courtGreen=rgba('47846c'),courtPaint=rgba('b0d5bf');
 for(const [cx,cy,w,h,slope,cols,rows] of [
  [426,1261,40,76,-.16,3,3],[558,1237,44,91,-.16,3,3],
  [1409,1490,56,124,.096,4,5],[2540,1170,111,102,.115,7,4]
 ]){
  for(let i=-w/2;i<w/2;i++)for(let j=-h/2;j<h/2;j++){
   const x=Math.round(cx+i-j*slope),y=Math.round(cy+j+i*slope),k=x+y*U;
   if(owner[k]||!surface[k]||surface[k]===8)continue;
   const a=(i+w/2)/(w/cols)%1,b=(j+h/2)/(h/rows)%1;
   const edge=Math.min(a,1-a,b,1-b);
   courts[k]=edge<.06?courtGreen:edge<.1||Math.abs(b-.5)<.026||Math.abs(Math.hypot(a-.5,2*b-1)-.18)<.033?courtPaint:courtBlue;
   surface[k]=8
  }
 }
 for(let y=1516;y<=1643;y++)for(let x=980;x<=1056;x++){
  const k=y*U+x;if(surface[k]!==7)continue;
  const dx=x-1025+(y-1516)*.1;
  const d=Math.hypot(dx,y-1593),r=Math.hypot(dx,y-1538);
  let color=(x+y)%16===0?rgba('ccbaa5'):rgba('e6d7b9');
  if(d<=24)color=d%5<1?rgba('b99675'):light;
  if(r<=10)color=r>8?light:r>6?dark:r>4?(x%2?brick:warm):stone;
  courts[k]=color;surface[k]=8;
 }
 const shore=rgba('517e66'),cliff=palette('5b6c52 846942 9a8051 baa16b');
 for(let y=0,k=0;y<V;y++)for(let x=0;x<U;x++,k++){
  const s=surface[k];if(!s)continue;
  const z=alt[k],u=north?x:x+y,v=north?y:1478+((y-x)>>1)-z;
  const r=rand();
  let c=grass[s===2?4:(r<.075?1:r>.93?2:3)];
  if(s===3)c=(![k+1,k-1,k+U,k-U].every(j=>surface[j]===3))?shore:water[r<.035?3:r<.042?4:1];
  if(s===4)c=asphalt;
  if(s===5)c=((x+y)%18<6&&((x*3+y)%13===0))?lane:tarmac;
  if(s===6)c=walk;
  if(s===7)c=((x+y)%13===0)?walk:stone;
  if(s===8)c=courts[k];
  if(s===9)c=corridor.data[k];
  if(!north){
   const e=surface[k+U]&&surface[k-1]?Math.max(0,z-Math.min(alt[k+U],alt[k-1])):13;
   for(let i=1;i<=e+1;i++)put(u,v+i,0,s===9&&z?ink:cliff[i>11?0:i>8?1:i>3?2:3]);
  }
  put(u,v,z,c);
 }
 function dot(x,y,z,c){const [a,b]=project(x,y,z);put(Math.round(a),Math.round(b),z,c)}
 for(let k=0;k<N;k++){
  const id=owner[k];if(!id)continue;
  const item=units[id],x=k%U,y=k/U|0,u=north?x:x+y,v=north?y:1478+((y-x)>>1);
  const side=owner[k-1]!==id,front=owner[k+U]!==id,back=owner[k-U]!==id,far=owner[k+1]!==id;
  const top=item.height+item.base;
  if(!north&&(front||side)){
   const normal=front?x:y;
   for(let i=item.base+1;i<top;i++){
    const row=i-item.base;
    const glass=row>1&&row%4>=2&&normal%4<2;
    let c=glass?ink:front?wall[item.color]:row%4?wall[2]:wall[1];
    if(item.original===11){
     c=glass?ink:front?light:stone;
     const delta=x-1030;
     if(front&&Math.abs(delta)<11&&y>1486){
      const arc=Math.min(Math.abs(delta+6),Math.abs(delta),Math.abs(delta-6));
      c=arc<2.6&&row<10+Math.sqrt(7-arc*arc)?ink:Math.hypot(delta,row-17)<2.6?brick:light
     }
    }
    put(u,v-i,i,c)
   }
  }
  let c=front||side?ink:back||far?light:roofs[item.color];
  if(!(front||side||back||far)&&x%18===0&&y%19<9)c=gravel;
  put(u,v-(north?0:top),top,c)
 }
 // Projected trees, with dense overlapping mixed broadleaf crowns on the ridge.
 function tree(x,y,r,h,shade){
  const k=y*U+x,z=alt[k],z0=z+(north?0:h),[a,b]=project(x,y,z0);
  const t=Math.floor(b),pal=leaves[shade];
  if(!north)for(let j=0;j<h;j++)put(a,t+j,z0-j,dark);
  const radius=north?Math.ceil(r*.75):r;
  for(let q=-radius;q<=radius;q++)for(let p=-radius;p<=radius;p++){
   const t2=p*p+q*q;
   if(t2>radius*radius+((p*3+q*5+x)%5))continue;
   const lightness=Math.max(0,Math.min(4,Math.floor(2.45-(p*.92+q*1.6)/radius+(t2>radius*radius*.77?-.97:0)+((p+q+y)%3)*.21)));
   put(a+p,t+q,north?z+h:z0-q*.63+1,pal[lightness]);
  }
 }
 // Leave narrow breaks in the crowns along the ridge and around field edges.
 const spaced=new Uint8Array(N);
 for(const k of wallSet){
  if(surface[k]===9)continue;
  for(let j=-2;j<=2;j++)spaced.fill(1,k+j*U-2,k+j*U+3);
  const x=k%U,y=k/U|0,z=alt[k];
  dot(x,y,z+1,ink);dot(x,y,z+2,stone);dot(x,y,z+3,light);
 }
 for(let k=0;k<N;k++)if(surface[k]===9)for(let j=-3;j<=3;j++)spaced.fill(1,k+j*U-3,k+j*U+4);

 for(let k=0;k<N;k++){
  const r=surface[k]===6&&k/U<725?5:surface[k]===8?3:0;
  if(r)for(let j=-r;j<=r;j++)spaced.fill(1,k+U*j-r,k+U*j+r+1)
 }
 if(trees)for(let y=65;y<1822;y+=5)for(let x=10;x<2895;x+=5){
  const a=x+(rand()*5|0),b=y+(rand()*5|0),k=b*U+a,s=surface[k];
  if(spaced[k]||(s!==1&&s!==2)||owner[k]||owner[k+2]||owner[k-2]||owner[k-2*U]||owner[k+2*U])continue;
  const forest=s===2&&b<790,roadEdge=surface[k+5]===4||surface[k-5]===4||surface[k+5*U]===4||surface[k-5*U]===4;
  if(rand()>(forest?.92:roadEdge?.73:s===2?.55:.21))continue;
  const size=forest?5+(rand()*5|0):roadEdge?8:3+(rand()*5|0);
  const sun=alt[k-6]-alt[k+6]+alt[k-6*U]-alt[k+6*U];
  const tint=forest?(sun>3?1:sun< -3?2:(a+b)%2):rand()<.65?2:1;
  tree(a,b,size,roadEdge?11+(rand()*6|0):Math.round(size*1.58),tint);
 }
 for(let i=0;i<12&&trees;i++)for(let sign of [-1,1]){
  const x=1024+sign*30-i,y=1522+9*i+sign*3;
  for(let j=0;j<4;j++)tree(x,y,7-j,6+j*4,1)
 }
 // South plaza, small scale version of the detailed view.
 for(let i=-14;i<=14;i++){
  for(let j=0;j<=4;j++)dot(1014+i,1625+Math.round(i*.1),j,j===4?light:j===2&&i%2?ink:stone)
 }
 for(let i=0;i<=20;i++)dot(1017,1593,i,ink);
 if(!north)for(let i=0;i<6;i++)for(let j=0;j<4;j++)dot(1017+i,1593,20-j,rgba('dc472d'));
 for(const [x,y]of signalPoints){
  for(let i=0;i<6;i++)dot(x,y,i,ink);
  dot(x,y,6,brick);dot(x+.9,y,6,warm)
 }
 // Thin road centres stay visible through trees in the north-up reference.
 if(north)for(const p of routes.concat(source?.roads||[])){
  if(p[0]<5)continue;
  for(let i=3;i<p.length;i+=2){
   const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)));
   for(let j=0;j<=n;j++){
    const a=Math.round(x+dx*j/n),b=Math.round(y+dy*j/n);
    for(const m of [-1,0,1]){
     const k=a+b*U+(Math.abs(dx)>Math.abs(dy)?m*U:m);
     if(!owner[k]&&(surface[k]===4||surface[k]===5))pixels[k]=surface[k]===5?tarmac:asphalt
    }
   }
  }
 }
 const [su,sv]=project(1023,1538,0);
 if(!north){
  const sprite=['w',' w   ww','  w  ww','   wwwg','    wwwg','    wwwg','    wwwg','   wwwwg','    g w','    g w','   wwwww','   abbba','   abbba','   abbba','   abbba','  gwwwggg'];
  const paint={w:rgba('ffffef'),a:rgba('743531'),g:rgba('91a5a4'),b:brick};
  sprite.forEach((row,j)=>[...row].forEach((c,i)=>{if(paint[c])put(su+i-5,Math.round(sv)+j-sprite.length,1+sprite.length-j,paint[c])}))
 }else for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)dot(1023+i,1538+j,16,light);
 return {W,H,pixels,depth,proj,traffic:[],units,owner,surface,alt};
}
