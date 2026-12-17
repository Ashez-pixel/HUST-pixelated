// Morning sun from the southeast. Project trees and buildings onto a shared
// light-space elevation map; reconstruct each receiver from its pixel depth.
const SUN_X=.94,SUN_Y=.58,SS=1.5,SW=5750,SH=3610;
function sunshine(world,withTrees){
 const key=withTrees?'leafSun':'bareSun';
 if(world[key])return world[key];
 const heights=new Uint8Array(SW*SH),roots=new Uint8Array(SW*SH);
 function stamp(x,y,z,r=0){
  const a=Math.round((x-SUN_X*z+1400)*SS),b=Math.round((y-SUN_Y*z+1900)*SS);
  const h=Math.round(z*1.5),q=r*SS;
  for(let j=-Math.floor(q);j<=q;j++){
   const dx=Math.round(Math.sqrt(q*q-j*j)),k=(b+j)*SW+a;
   for(let i=k-dx;i<=k+dx;i++)if(heights[i]<h)heights[i]=h
  }
 }
 function roofShadow(rings,z,h){
  const ys=rings.flat().map(p=>p[1]);
  for(let y=Math.ceil(Math.min(...ys)*SS);y<=Math.max(...ys)*SS;y++){
   const xs=[];
   for(const p of rings)for(let j=0,k=p.length-1;j<p.length;k=j++){
    const [x,a]=p[j],[u,b]=p[k],v=y/SS;
    if((a>v)!=(b>v))xs.push(x+(u-x)*(v-a)/(b-a))
   }
   xs.sort((a,b)=>a-b);
   for(let i=1;i<xs.length;i+=2){
    const x=xs[i-1],r=xs[i],v=y/SS;
    const top=z+h;
    for(let a=x;a<=r;a+=1/SS)stamp(a,v,top);
    // West extrusion and both walls at a change in scanline coverage.
    for(let f=z;f<top;f+=.78)stamp(x,v,f)
   }
  }
  for(const p of rings)for(let i=0,k=p.length-1;i<p.length;k=i++){
   const [x,y]=p[k],[a,b]=p[i],n=Math.ceil(Math.hypot(x-a,y-b)*SS);
   for(let j=0;j<n;j++)for(let f=z;f<z+h;f+=.63)stamp(x+(a-x)*j/n,y+(b-y)*j/n,f)
  }
 }
 for(const g of world.units){
  if(['H004','W104635023','W103495743'].includes(g.id))continue;
  if(g.parts)for(const v of g.parts){
   roofShadow([v.ring],g.z+v.base,v.top-v.base);
   if(v.ridge){
    const {at,L,D}=dormFrame(g),rise=v.ridge[0][2]-v.top;
    // Sample successive roof contours between the eaves and the ridge.
    for(let i=0;i<8;i++){
     const t=i/8,x=-1.05+6.05*t,y=-1.14+(D/2+1.14)*t;
     const r=[at(x,y),at(L-x,y),at(L-x,D-y),at(x,D-y)];
     roofShadow([r],g.z+v.top,.28+(rise-.28)*(.7*t+.3*t*t))
    }
   }
   if(v.panels)for(const [a,b] of v.panels)
    for(let j=0;j<=12;j++)stamp(a[0]+(b[0]-a[0])*j/12,a[1]+(b[1]-a[1])*j/12,g.z+a[2])
  }
  else roofShadow(g.rings,g.z,g.height)
 }
 for(const [u,v,a,b,n,style] of LIBRARY_BLOCKS){
  const x=-220+(u-474)/4.15,y=-222+(v-828)/4.15,w=(a-u)/4.15,d=(b-v)/4.15;
  roofShadow([[[x,y],[x+w,y],[x+w,y+d],[x,y+d]]],0,n*(style===2?4.05:4.18)+1)
 }
 if(withTrees)for(const t of world.forest){
  const {index,turn}=variant(t),model=specimen(index,turn);
  // Ground-contact occlusion and the first metres of trunk are narrower
  // than a shadow texel. Keep them separate from the canopy height bias.
  const root=(x,y)=>Math.round((y+1900)*SS)*SW+Math.round((x+1400)*SS);
  for(let h=0;h<t.h*.38;h+=.18){
   const i=root(t.x-SUN_X*(h+t.z),t.y-SUN_Y*(h+t.z));
   roots[i]=Math.max(roots[i],h<.65?4:3);
  }
  for(const [x,y,z,r,d] of model.shadowLeaves)
   stamp(t.x+x*t.r,t.y+y*t.r,t.z+(z+d*.51)*t.h,Math.max(.21,r*t.r*.89));
  for(const [a,b,r] of model.branches)if(r>.8)
   for(let j=0;j<=9;j++)stamp(t.x+t.r*(a[0]+(b[0]-a[0])*j/9),t.y+t.r*(a[1]+(b[1]-a[1])*j/9),t.z+t.h*(a[2]+(b[2]-a[2])*j/9))
 }
 return world[key]={heights,roots}
}
function illuminate(world,trees,pixels,depth,W,left,top,xa,xb,ya,yb){
 const {heights:shadow,roots}=sunshine(world,trees);
 for(let k=0;k<pixels.length;k++){
  const c=pixels[k];if(!c)continue;
  const z=depth[k]*.01,u=left+k%W,v=top+(k/W|0)+z*2.5;
  const x=xa*u+xb*v,y=ya*u+yb*v;
  const a=(x-SUN_X*z+1400)*SS,b=(y-SUN_Y*z+1900)*SS;
  const i=(b|0)*SW+(a|0),h=Math.max(0,z*1.5+2.1);
  const occluded=(shadow[i]>h)+(shadow[i+1]>h)+(shadow[i+SW]>h)+(shadow[i+SW+1]>h);
  const f=Math.max(occluded*.25,(roots[i]+roots[i+1]+roots[i+SW]+roots[i+SW+1])*.06),noise=((Math.imul(u,131)^(Math.imul(v*4,1947)>>>3))&7)-3;
  const r=Math.min(255,Math.max(0,(c&255)*(1.022-.43*f)+noise+3*f))|0;
  const g=Math.min(255,Math.max(0,(c>>8&255)*(.983-.344*f)+noise+4*f))|0;
  const bl=Math.min(255,Math.max(0,(c>>16&255)*(.925-.225*f)+noise+10*f))|0;
  pixels[k]=0xff000000|r|g<<8|bl<<16
 }
}
