// Emissive materials are carried through depth testing. They only become
// lights if the final visible pixel belongs to a lit surface.
const [LIT_WARM,LIT_COOL,LIT_HALL,LIT_WHITE,LIT_GREEN,LIT_NAVY,LIT_LAMP,LIT_SHOP]=
 colors('ffcb77 c4d7ee ffe5a2 f3fffb 37ffad 172f57 fff4b2 99e7be');
function afterDark(pixels,depth,W,H,spots){
 for(let k=0;k<pixels.length;k++){
  const c=pixels[k];
  if(!c||c===LIT_WARM||c===LIT_COOL||c===LIT_HALL||c===LIT_WHITE||
     c===LIT_GREEN||c===LIT_NAVY||c===LIT_LAMP||c===LIT_SHOP)continue;
  const r=c&255,g=c>>8&255,b=c>>16&255;
  // Dusk ambient light, with a cool blue cast in the shadows.
  const R=5+.215*r+.04*b,G=9+.26*g+.056*b,B=20+.31*b+.105*g;
  pixels[k]=0xff000000|(B|0)<<16|(G|0)<<8|(R|0)
 }
 for(const [x,y,rx,ry,red,green,blue,limit,point] of spots){
  const i0=Math.max(0,Math.floor(x-rx)),i1=Math.min(W-1,Math.ceil(x+rx));
  const j0=Math.max(0,Math.floor(y-ry)),j1=Math.min(H-1,Math.ceil(y+ry));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const k=j*W+i,c=pixels[k];if(!c||depth[k]>limit)continue;
   if(c===LIT_NAVY||c===LIT_GREEN||c===LIT_WHITE)continue;
   const d=((i-x)/rx)**2+((j-y)/ry)**2;
   if(d>=1)continue;
   const gain=(1-d)**2/(point?1+10*d:1);
   pixels[k]=0xff000000|Math.min(255,(c&255)+red*gain)|
    Math.min(255,(c>>8&255)+green*gain)<<8|Math.min(255,(c>>16&255)+blue*gain)<<16
  }
 }
}
