// Metres, relative to 南一楼. East +x, south +y, up +z. View from the southwest.
// density controls sampling pitch, never the world geometry or RNG sequence.
function paint(north=false,vegetation=true,D=1){
if(D!==1&&D!==2)throw new RangeError('Use a density of 1 or 2');
const W=D*(north?2760:4400),H=D*(north?2210:2470),ox=D*(north?1480:2680),oy=D*(north?1320:1300);
const pixels=new Uint32Array(W*H), depth=new Uint16Array(W*H);
const proj=(x,y,z=0)=>north?[ox+2*D*x,oy+2*D*y,z]:[ox+2*D*(x+y),oy+D*y-D*x-D*z*2.5,z];
let seed=1037;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(rnd()*a.length)];
const rgb=s=>{let c=parseInt(s,16);return (0xff000000|(c&255)<<16|c&65280|c>>>16)>>>0};
const colors=s=>s.split(' ').map(rgb);
const [ink,slate,ivory,white,grass,pave,road,water]=colors('283943 465766 e9dfbe fff4d9 92b556 c7ba9f 858990 439fa4');
function put(x,y,z,c){
  x=Math.round(x);y=Math.round(y);
  const i=y*W+x;
  if(x<0||x>=W||y<0||y>=H||depth[i]>Math.round(z*100))return;
  pixels[i]=c;depth[i]=Math.round(z*100);
}
function stamp(x,y,z,c){
 for(let j=0;j<D;j++)for(let i=0;i<D;i++)put(x+i,y+j,z,c)
}
function line(a,b,c,th=1){
  const [x,y,z]=proj(...a),[u,v,h]=proj(...b),n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;
  for(let i=0;i<=n;i++){
    const t=i/n;
    for(let j=0;j<th;j++)put(x+(u-x)*t,y+(v-y)*t+j,z+(h-z)*t+.03,c);
  }
}
function face(points,c,edge){
  const p=points.map(q=>proj(...q));
  let lo=Math.ceil(Math.min(...p.map(q=>q[1]))),hi=Math.max(...p.map(q=>q[1]));
  for(let y=lo;y<hi;y++){
    let l=Infinity,r=-Infinity,h=0,k=0;
    for(let i=0;i<p.length;i++){
      const [x1,y1,z1]=p[i],[x2,y2,z2]=p[(i+1)%p.length];
      if(y<Math.min(y1,y2)||y>=Math.max(y1,y2))continue;
      const t=(y-y1)/(y2-y1),x=x1+t*(x2-x1),z=z1+t*(z2-z1);
      if(x<l){l=x;h=z} if(x>r){r=x;k=z}
    }
    for(let x=Math.ceil(l);x<=r;x++)put(x,y,h+(k-h)*(x-l)/(r-l||1),c);
  }
  if(edge)for(let i=0;i<points.length;i++)line(points[i],points[(i+1)%points.length],edge);
}
function rect(x,y,w,d,c,z=0,edge){
  face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,edge);
}
function box(x,y,w,d,z,h,top,front,side,edge=ink){
  const a=y+d,b=x+w,t=h+z;
  face([[x,a,z],[b,a,z],[b,a,t],[x,a,t]],front,edge);
  face([[x,y,z],[x,a,z],[x,a,t],[x,y,t]],side,edge);
  rect(x,y,w,d,top,t,edge);
}
const mask=new Uint8Array(1400*1180);
const ix=(x,y)=>Math.round(x)+740+1400*(Math.round(y)+690);
function mark(x,y,w,d,val=1){
  for(let j=Math.floor(y);j<=y+d;j++)mask.fill(val,ix(x,j),ix(x+w,j)+1);
}
function pad(x,y,w,d,c=pave){
  rect(x,y,w,d,c,0,rgb('9d997f'));mark(x,y,w,d);
}
function disk(x,y,a,b,c,z=0){
  const [u,v]=proj(x,y,z);a*=D;b*=D;
  for(let j=-b;j<=b;j++){
    const dx=Math.round(a*Math.sqrt(1-j*j/(b*b)));
    for(let i=-dx;i<=dx;i++)put(u+i,v+j,z,c);
  }
}
function path(points,width,c,block=true){
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i],D=Math.hypot(u-x,v-y),a=(v-y)/D*width/2,b=(x-u)/D*width/2;
    face([[x-a,y-b],[x+a,y+b],[u+a,v+b],[u-a,v-b]],c);
    if(block){
      // Exact point-to-segment distance keeps a diagonal kerb from swallowing
      // the planting strip. The old axis-aligned squares erased long avenues.
      const r=width*.5;
      for(let j=Math.floor(Math.min(y,v)-r);j<=Math.max(y,v)+r;j++)
        for(let k=Math.floor(Math.min(x,u)-r);k<=Math.max(x,u)+r;k++){
          const t=Math.max(0,Math.min(1,((k-x)*(u-x)+(j-y)*(v-y))/(D*D)));
          if((k-x-t*(u-x))**2+(j-y-t*(v-y))**2<=r*r)mask[ix(k,j)]=1;
        }
    }
  }
}
function shadow(x,y,w,d,h){
  if(north)return;
  const u=h*.63,v=-h*.30;
  face([[x,y],[x+u,y+v],[x+w+u,y+v],[x+w+u,y+d+v],[x+w,y+d],[x,y+d]],rgb('557850'));
}
const turf=colors('87aa56 94b559 9dbb60 a8c36a 8caf56 83a750');
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const a=(north?(x-ox)/2:(x-ox)/4-(y-oy)/2)/D,b=(north?(y-oy)/2:(x-ox)/4+(y-oy)/2)/D;
  if(a< -705||a>589||b< -634||b>265)continue;
  const n=Math.sin(a*.035)+Math.cos(b*.075)+Math.cos((a-b)*.11);
  pixels[y*W+x]=rnd()<.017?pick(turf):n<-.85?turf[4]:n>1?turf[2]:grass;
}
