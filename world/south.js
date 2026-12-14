function limestone(x,y,w,d,f,bays,endBays,entrance=false){
 const h=1+f*3.58,s=y+d;
 const [cream,shadedStone,cap,sill,roofing]=colors('e4d6ba a9a294 fff1cf b6af9f c1c0b4');
 buildings.push([x,y,w,d,h]);mark(x-2,y-2,w+4,d+4);shadow(x,y,w,d,h);
 box(x,y,w,d,0,h,roofing,cream,shadedStone);
 for(let j=0;j<2;j++){
   const len=j?d:w,count=j?endBays:(bays||8);
   const at=(u,z)=>j?[west?x-.18:x+w+.18,y+u,z]:[x+u,south?s+.18:y-.18,z];
   const patch=(u,v,z,t,c)=>face([at(u,z),at(v,z),at(v,t),at(u,t)],c);
   patch(0,len,.1,1.6,j?grey:sill);
   for(let k=0;k<f;k++){
     const z=1.73+3.58*k;
     for(let i=0;i<count;i++){
       const mid=1.05+(len-2.1)*(i+.5)/count,half=(len-2.1)/count*.305;
       if(entrance&&!j&&south)continue;
       const a=mid-half,b=mid+half;
       patch(a-.24,b+.24,z-.1,z+2.44,j?slate:sill);
       patch(a,b,z,z+2.24,j?rgb('344352'):pick([glass,slate,rgb('445c69')]));
       line(at(a,z+.08),at(b,z+.08),j?metal:blue);
       if(!j)line(at(mid,z+.24),at(mid,z+2.0),metal);
     }
   }
   for(let z of [1.53,h-1.1,h-.15])line(at(0,z),at(len,z),j?sill:cap,2);
 }
 // Light stone parapets; no industrial rooftop plant on this elevation.
 box(x-.36,y-.36,w+.72,d+.72,h,.54,cap,cap,sill,grey);
 rect(x+.66,y+.66,w-1.32,d-1.32,roofing,h+.62,grey);
 for(let i=3;i<w-2;i+=4)line([x+i,y+1,h+.72],[x+i,s-1,h+.72],sill);
 return h;
}
// Widths follow the two OSM returns. Keep the original three arches and
// the central setback while extending both wings to the surveyed corners.
for(const x of [-68,13])limestone(x,-5,55,10,7,15,3);
for(const x of [-47,13])limestone(x,4.8,34,5.2,7,10,2);
for(const sign of [-1,1]){
 const left=sign<0;
 limestone(left?-78:67,-35,11,70,7,3,18);
 for(const y of [-35,25]){
  limestone(left?-98:78,y,20,10,7,5,3);
  limestone(left?-115:97,y<0?-40:18,18,22,7,5,6);
 }
}
for(const x of [-46,32]){
 limestone(x,-11,14,23,7,3,6);
 for(let i=0;i<3;i++){
   box(x+1.55+4.15*i,12.28,2.6,.17,1.5,19.8,metal,glass,slate);
   for(let j=0;j<6;j++)line([x+1.6+4.15*i,12.6,2+j*3.5],[x+4.1+4.15*i,12.6,2+j*3.5],metal);
 }
}
for(let i=0;i<9;i++)box(-16,19.5-i*.71,32,.87,0,.2+i*.22,ivory,grey,slate,grey);
const ledge=limestone(-14,-12,28,24,8,0,6,true);
// Ninth storey sits behind the main cornice.
box(-12,-10,24,18,ledge+.75,3.6,ivory,rgb('d6c8ac'),rgb('a39e8f'));
for(let i=0;i<7;i++)box(-11+3.4*i,8.1,2,.1,ledge+1.4,1.85,metal,glass,slate);
box(-12.5,-10.5,25,19,ledge+4.35,.48,ivory,ivory,grey);
rect(-11.7,-9.7,23.4,17.4,rgb('c5c2b7'),ledge+4.9,grey);
box(-14,11.8,28,1.8,1.9,16.7,ivory,rgb('eadac1'),grey);
for(const x of [-8,0,8]){
 for(const [r,y,c] of [[3.56,13.76,rgb('b9aa96')],[3.23,13.97,ink]]){
   const arc=[[x-r,y,2],[x+r,y,2]];
   for(let k=0;k<=16;k++)arc.push([x+r*Math.cos(k*Math.PI/16),y,11.8+r*Math.sin(k*Math.PI/16)]);
   face(arc,c,ivory);
 }
 for(let j=-2;j<=2;j++)line([x+j,14.2,2.25],[x+j,14.2,7],j%2?metal:glass);
 line([x-3,14.3,7],[x+3,14.3,7],metal);
}
for(const x of [-12,-4,4,12]){
 box(x-.53,14,1.06,.62,2,14,ivory,white,grey,ivory);
 box(x-.85,14,1.7,.85,15.8,.72,white,ivory,grey);
}
box(-15,10.5,30,4,17.5,.9,ivory,white,grey,grey);
for(const x of [-11,-7.5,7.5,11])for(let i=0;i<3;i++)box(x-1,12.4,2,.13,19.4+i*3.28,2.08,metal,glass,slate);
box(-5.6,12,11.2,.6,18.6,10.35,ivory,rgb('eadcc4'),grey,ivory);
if(!north){
 for(const [r,color,offset] of [[2.9,ivory,0],[2.5,rust,.25],[1.7,ridge,.5]]){
   face(Array.from({length:28},(_,i)=>[r*Math.cos(i*Math.PI/14),13.5+offset,24+r*Math.sin(i*Math.PI/14)]),color);
 }
}
box(-2,138,4,4,0,.75,ivory,grey,slate);
line([0,140,0],[0,140,23],slate);line([.5,140,0],[.5,140,23],white);
if(!north)face([[0,140,23],[6,140,22.4],[6,140,18.4],[0,140,19]],rgb('ed3c26'),rust);
// The stone figure is stationary. The raised arm points to the viewer's left.
const granite=colors('522f30 763b33 9c5140 bc7659 deb799');
for(let j=0;j<4;j++){
 const r=5.1-.58*j;
 box(-r,70-r,r*2,r*2,.19+j*.32,.32,white,ivory,grey,grey)
}
box(-3.1,66.9,6.2,6.2,1.47,.62,granite[3],granite[2],granite[1],granite[0]);
box(-2.5,67.5,5,5,2.09,5.35,granite[4],granite[2],granite[1]);
box(-1.96,72.52,3.92,.07,2.48,4.55,granite[3],granite[1],granite[0],granite[3]);
box(-2.88,67.12,5.76,5.76,7.44,.43,white,ivory,grey);
box(-2.32,67.68,4.64,4.64,7.87,.45,white,ivory,grey);
const stone=colors('495861 74878b a6b7b2 d7ddd1 fffef0');
const statue=[
'  43',
'  443',
'   431     232',
'   341    34431',
'   3431   34331',
'    3431  2442',
'    23443312321',
'     23444323432',
'      12344334431',
'       1234343421',
'       1234343312',
'       1234333212',
'       1234343212',
'       1234343212',
'       2234343211',
'       233434332',
'      1233434332',
'      1233434332',
'      12334343321',
'     123334343321',
'     112333333221',
'       1231 232',
'       1231 132',
'       123  132',
'      1222  1222',
'      0011  0111'];
const [sx,sy]=proj(0,70,8.32);
if(!north)statue.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!==' ')stamp(sx+D*i-11*D,sy+D*j-statue.length*D+D,8.4+(statue.length-j)*.4,stone[+v])}));
// South Gate. Hand-set bitmap lettering.
box(-16,175,32,4,0,1,ivory,grey,ink);
box(-15,176,30,2,1,5.7,ivory,rgb('e9dbbf'),grey);
const glyphs=['212 224 444 c98 540 24e 200 040 7fc 040 040','040 040 7fc 444 444 444 7fc 444 040 040 040','192 e8a 142 102 f92 30a 382 535 952 112 112','210 210 f7e 210 27c 342 e24 218 218 224 2c2','040 040 040 7fc 040 0a0 0a0 110 110 208 406','492 244 000 ffe 802 3f8 010 020 ffe 040 0c0'];
if(south)glyphs.forEach((g,k)=>g.split(' ').forEach((w,i)=>{for(let j=0;j<12;j++)if(parseInt(w,16)&(2048>>j))stamp(...proj(-14+4.8*k+j*.40,178.4,6.1-i*.4),ink)}));
for(let x=-21;x<=21;x+=2)box(x,186,.6,.6,0,1,ivory,grey,ink);
for(const x of [-34,26]){
  box(x,175,8,6,0,3.5,ivory,glass,metal);
  box(x-.6,174.4,9.2,7.2,3.5,.7,metal,grey,slate);
}
for(let i=0;i<170;i++)disk(-16+32*rnd(),181+2*rnd(),1,1,pick([rust,tile,ridge,ivory]),.8);
