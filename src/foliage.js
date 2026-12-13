// Heights are crown tops above ground, in metres. See evidence.md for sources.
seed=1952;
const forest=[],spacing=new Uint8Array(mask.length);
const greens={
 plane:['23493e 356441 51863f 77a645 a7c558','21473f 356649 538a49 83ae4b b0c963'],
 camphor:['183f3a 285745 39784b 609343 8eb454'],
 broad:['24493f 345f43 518045 759e47 9bba58','214438 2f6041 467946 629752 91b95d','224842 34654d 518652 71a453 9eba59'],
 garden:['29443b 39633f 5a8337 79a141 aac757'],
 cedar:['19383a 245145 356c54 50805a 78a16c'],
 conifer:['1d4139 2d5745 3d754d 66944e 9eb655'],
 redwood:['1e4338 365f39 518139 789f3e a3bb51']
};
for(const k in greens)greens[k]=greens[k].map(colors);
function plant(x,y,type,h,r,dx=0,dy=0,priority=false){
  if(x< -700||x>584||y< -629||y>341)return;
  const n=ix(x,y);
  if(!priority&&(mask[n]||spacing[n]))return;
  const space=Math.round(r*.89);
  for(let j=-space;j<=space;j++){
    const k=Math.round(Math.sqrt(space*space-j*j));
    spacing.fill(1,n+j*1400-k,n+j*1400+k+1);
  }
  forest.push({x,y,type,h,r,dx,dy});
}
// Named trees have first claim on their planting strips.
for(const p of trees)if(['cedar','garden','conifer'].includes(p[2]))plant(...p,0,0,true);
for(const p of [[-49,-31,19,11],[55,-34,15,8],[-225,-76,14,6],[-187,-76,14,7],[-163,-76,13,6]])
  plant(p[0],p[1],'camphor',p[2],p[3]);
for(const p of trees)if(['plane','broad'].includes(p[2]))plant(...p);
for(let j=-627;j<183;j+=9.2)for(let i=-698;i<580;i+=9.2){
  const x=i+rnd()*7.5,y=j+rnd()*7.5;
  if((Math.abs(x)<55&&y>2)||(x> -262&&x< -130&&y> -240&&y< -205))continue;
  if(rnd()>.65+.20*Math.cos(x*.071+y*.054))continue;
  const small=rnd()<.20;
  plant(x,y,small?'garden':'broad',small?4+rnd()*3:9+rnd()*7,small?2.9+rnd()*1.4:4.6+rnd()*3.3);
}
// Coarse clustered silhouettes. Keep each two-pixel patch a single value.
const trunk=colors('493e35 83715a b5a984 d2bc91');
const shaded=new Map();
function shade(x,y,r){
  const [u,v]=proj(x,y);
  const a=Math.ceil(D*r*2.63),b=Math.ceil(D*r*1.30);
  for(let j=-b;j<=b;j++){
    const len=Math.round(a*Math.sqrt(1-j*j/(b*b)));
    let pos=Math.round(v+j)*W+Math.round(u);
    for(let k=pos-len;k<=pos+len;k++){
      const c=pixels[k];if(!c||depth[k])continue;
      if(!shaded.has(c)){
        const d=(0xff000000|((c&255)*.60|0)|((c>>8&255)*.73|0)<<8|((c>>16&255)*.78+11|0)<<16)>>>0;
        shaded.set(c,d);shaded.set(d,d);
      }
      pixels[k]=shaded.get(c);
    }
  }
}
function drawTree({x,y,type,h,r,dx,dy}){
  const conifer=['cedar','redwood','conifer'].includes(type);
  seed=(Math.round(x*100)*73856093^Math.round(y*100)*19349663)>>>0;
  const pal=pick(greens[type]),u=x+dx,v=y+dy;
  const [a,b]=proj(u,v),step=r>4?2:1;
  if(!north){
    const width=r>7?3:2;
    for(let i=0;i<width;i++){
      const dr=(i-width/2)*.46;
      line([x+dr,y,0],[x+dr+dx*.34,y+dy*.34,h*.53],trunk[i]);
      if(type==='plane')line([x+dr,y,0],[x+dr,y,1.15],ivory);
    }
    if(!conifer)for(let i of [-1,1]){
      line([x+dx*.21,y+dy*.21,h*.29],[u+r*i*.62,v,h*.58],trunk[0],2);
      line([x+dx*.21,y+dy*.21,h*.30],[u+r*i*.62,v,h*.59],trunk[1]);
    }
  }
  // Project an ellipsoidal branch cluster, retaining the height at each pixel.
  function lobe(px,py,z,radius,rise,light){
    const [sx,sy]=proj(px,py,z),rx=D*(north?2:2.78)*radius;
    const ry=north?rx:D*Math.hypot(1.41*radius,2.5*rise);
    const top=Math.floor((sy-ry)/step)*step,bot=sy+ry;
    const bias=north?0:D*2.5*rise*rise/ry;
    for(let j=top;j<bot;j+=step){
      const t=(j-sy)/ry;if(Math.abs(t)>=1)continue;
      const span=rx*Math.sqrt(1-t*t),left=Math.round((sx-span)/step)*step;
      for(let i=left;i<sx+span;i+=step){
        const s=(i-sx)/rx,l=1-s*s-t*t;
        if(l<0)continue;
        const cap=Math.sqrt(l);
        const height=z+cap*(north?rise:D*rise*1.41*radius/ry)-t*bias;
        const tone=1.27+light+cap*1.38-s*.67-t*1.62;
        const color=pal[Math.min(4,Math.max(0,tone|0))];
        for(let di=0;di<step;di++)for(let dj=0;dj<step;dj++)put(i+di,j+dj,height,color);
      }
    }
  }
  if(conifer){
    // Offset tier tips and hanging branch ends distinguish cedars from round crowns.
    const levels=type==='cedar'?8:7;
    for(let k=0;k<levels;k++){
      const t=k/levels,rad=r*(1-t*.86)*(.88+rnd()*.27),z=h*(.23+t*.75);
      lobe(x,y,z,rad,h*.069,k*.05-.08);
      for(let m=0;m<4;m++){
        const a=(m+rnd()*.45)*Math.PI/2+k*.49;
        lobe(x+Math.sin(a)*rad*.72,y+Math.cos(a)*rad*.72,z-h*.026,rad*(.30+rnd()*.31),h*.053,k*.041-.08);
      }
    }
    lobe(x,y,h*.932,r*.17,h*.068,.6);
  }else{
    const z=h*.675,rz=h*.32;
    lobe(u,v,z,r*.83,rz,-.16);
    const count=type==='plane'?8:6;
    for(let k=0;k<count;k++){
      const a=(k+rnd()*.4)*Math.PI*2/count;
      const f=.41+.17*rnd();
      lobe(u+Math.cos(a)*r*.58,v+Math.sin(a)*r*.58,z-rz*.42+rnd()*rz*.61,r*f,rz*(.47+rnd()*.29),rnd()*.56-.4);
    }
    lobe(u-r*.16,v+r*.09,h*.833,r*.49,h*.167,.38);
  }
}
if(vegetation){
  if(!north)for(const t of forest)shade(t.x+t.dx+t.h*.38,t.y+t.dy-t.h*.17,t.r*.97);
  for(const t of forest)drawTree(t);
}
for(const [x,y] of lamps){
  if(buildings.some(([a,b,w,d])=>x>=a&&x<a+w&&y>=b&&y<b+d))continue;
  line([x,y,0],[x,y,6],slate);line([x+.38,y,0],[x+.38,y,6],ivory);
  disk(x,y,2,2,ink,6.5);disk(x,y,1,1,white,6.8);
}
return {W,H,pixels,depth,proj,traffic,buildings,avenues,forest};
}
