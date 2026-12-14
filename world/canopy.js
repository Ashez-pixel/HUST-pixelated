// Visible fork structure, patches of mottled bark, distinct leaf sprays.
function drawTree(t){
 const {index,turn}=variant(t),{branches,leaves}=specimen(index,turn),pal=GROVE[index].pal;
 const bark=index<2?colors('4d4436 8a795c bbb092 e2cfac'):colors('392f2a 574739 8a7852 b7a27b');
 const at=([a,b,h])=>[t.x+a*t.r,t.y+b*t.r,t.z+h*t.h];
 if(!north)for(const [a,b,w] of branches){
  const p=at(a),q=at(b);
  const [x,y,z]=proj(...p),[u,v,h]=proj(...q),n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)));
  for(let i=0;i<=n;i++){
   const xx=x+(u-x)*i/n,yy=y+(v-y)*i/n,H=z+(h-z)*i/n;
   const k=(i*127^turn*43^Math.floor(t.x)*13)&15;
   put(xx,yy,H,bark[0]);
   if(w>.45)put(xx+1,yy,H,bark[k<4?2:1]);
   if(w>1)put(xx+2,yy,H,bark[k<6?3:2])
  }
 }
 let s=0;
 for(const [x,y,z,r,h,brightness] of leaves){
  const [wx,wy,wz]=at([x,y,z]),[u,v]=proj(wx,wy,wz);
  const rad=t.r*r,up=t.h*h,rx=Math.max(.8,rad*(north?2:2.82)),ry=north?rx:Math.max(.86,Math.hypot(rad*1.41,up*2.5));
  const a=Math.round(u),b=Math.round(v),base=Math.round(1.7+brightness*1.4+(x*1.28+y*.72)+z*1.43);
  const seed=++s*8171+turn*71;
  for(let j=-Math.ceil(ry);j<=ry;j++){
   const dy=j/ry,k=1-dy*dy;
   if(k<0)continue;
   const radius=Math.round(rx*Math.sqrt(k));
   for(let i=-radius;i<=radius;i++){
    const dx=i/rx,body=k-dx*dx;
    const f=Math.imul((seed^(i*71+j*627)),0x45d9f3b)>>>23;
    if((body<.32&&f<130)||f<11)continue;
    const cap=Math.sqrt(Math.max(0,body));
    const surface=north?up*cap:up*(cap*1.41*rad-2.5*up*dy)/ry;
    const sunX=[.86,0,-.86,0,.8][dir],sunY=[-.65,-.94,-.75,.53,.44][dir];
    const group=(Math.imul(seed^((i>>1)*23+(j>>1)*113),0x45d9f3b)>>>27);
    const l=base+cap*.52+dx*sunX+dy*sunY+(group<4?.84:group>25?-.73:0)-.16;
    put(a+i,b+j,wz+surface,pal[Math.max(0,Math.min(7,l|0))])
   }
  }
 }
}
