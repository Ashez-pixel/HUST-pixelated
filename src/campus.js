const facades=[
  'e6cfaa a7947a fff1ca 8f897b b9b5a5', // limestone
  'd7ac82 997359 fde0a8 92877a b7af9f',
  'b85a3f 853e35 f4bb82 877c76 c4b09b',
  'efe5cb aba99c fff8da 939e9d c2c8bf',
  '984537 653638 c87b55 826e64 c5b19a',
  'b69c81 786963 eed9bc 757e82 adb3b0',
  '68909a 3e6072 b7d5cb 8b9c9b c2ccc2'
].map(colors);
const [rust,tile,ridge,deepTile,jade,grey,glass,metal,blue]=colors('ac422d d9663c ffab63 81362d 287762 757e7e 305066 67868e 8fb9bf');
const panes=colors('355263 2c4557 345969 527284 365061 3c6375 8a7c60');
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
function block(x,y,w,d,f=4,style=0,hip=false,step=3.9){
  const [front,side,trim,parapet,top]=facades[style],h=f*step+1;
  const z0=.4;
  buildings.push([x,y,w,d,h]);
  mark(x-2,y-2,w+4,d+4);shadow(x,y,w,d,h);
  box(x,y,w,d,0,h,top,front,side);
  for(let k=0;k<2;k++){
    const at=(t,z)=>k?[x-.24,y+t,z]:[x+t,y+d+.24,z],len=k?d:w;
    const n=Math.max(1,Math.round(len/(style===4?3.1:3.65))),pitch=len/n;
    line(at(0,1),at(len,1),grey,2);
    for(let j=0;j<f;j++){
      const z=1.6+j*step;
      if(style===4||style===6||style===3||j===0)line(at(0,z-.2),at(len,z-.2),k?parapet:trim);
      for(let i=0;i<n;i++){
        const t=i*pitch+.8,span=pitch-(style===4||style===6?.8:1.53);
        const a=z+.25,b=z+step-.9;
        const color=k?ink:pick(panes);
        face([at(t,a),at(t+span,a),at(t+span,b),at(t,b)],color);
        line(at(t,b-.15),at(t+span,b-.15),ink);
        line(at(t,a),at(t+span,a),k?metal:blue);
        if(!k&&rnd()<.45)line(at(t+.4,a),at(t+.4,b-.6),metal);
        if(i%5===1&&j>0&&style!==4&&rnd()<.27)line(at(t+span+.22,a+.58),at(t+span+1.12,a+.58),ivory,2);
      }
    }
    line(at(0,h-1),at(len,h-1),k?parapet:trim,2);
  }
  if(hip)roof(x,y,w,d,h,Math.min(5,Math.min(w,d)*.27),style===0);
  else{
    rect(x+.8,y+.8,w-1.6,d-1.6,parapet,h+.08,trim);
    rect(x+1.7,y+1.7,w-3.4,d-3.4,top,h+.16,grey);
    for(let a=6;a<w-5;a+=8)line([x+a,y+2,h+.22],[x+a,y+d-2,h+.22],parapet);
    if(w>13&&d>10){
      box(x+3,y+3,7,5,h+.28,2,trim,front,side);
      const count=style===4?2:Math.floor(rnd()*5);
      for(let i=0;i<count&&i*5<w-19;i++)box(x+w-7-5*i,y+4,2.7,2.1,h+.25,1.3,ivory,grey,slate);
      if(w>42&&style!==4){
        const t=x+14+rnd()*(w-33);
        box(t,y+d-7,9,4,h+.3,1.5,top,parapet,grey);
        line([t+3,y+d-5,h+1.9],[t+3,y+d-5,h+5],slate);
        if(style===3||style===1)for(let i=0;i<Math.min(6,Math.floor((w-32)/5));i++)
          box(x+14+i*5,y+4,4,4,h+.26,.45,metal,glass,slate,grey);
      }
    }
  }
  return h;
}
// 南一楼。沿东西向逐段定位，南立面朝向广场，西侧短面朝南二楼。
// 房产处记载最高九层，分层退台、窗距与层高依实景估绘。
function limestone(x,y,w,d,f,bays,endBays,entrance=false){
 const h=1+f*3.58,s=y+d;
 const [cream,west,cap,sill,roofing]=colors('e4d6ba a9a294 fff1cf b6af9f c1c0b4');
 buildings.push([x,y,w,d,h]);mark(x-2,y-2,w+4,d+4);shadow(x,y,w,d,h);
 box(x,y,w,d,0,h,roofing,cream,west);
 for(let j=0;j<2;j++){
   const len=j?d:w,count=j?endBays:bays;
   const at=(u,z)=>j?[x-.18,y+u,z]:[x+u,s+.18,z];
   const patch=(u,v,z,t,c)=>face([at(u,z),at(v,z),at(v,t),at(u,t)],c);
   patch(0,len,.1,1.6,j?grey:sill);
   for(let k=0;k<f;k++){
     const z=1.73+3.58*k;
     for(let i=0;i<count;i++){
       const mid=1.05+(len-2.1)*(i+.5)/count,half=(len-2.1)/count*.305;
       if(entrance&&!j&&k<5)continue;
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
block(-31,-39,70,18,5,1);
for(const x of [-63,13])limestone(x,-10,50,18,7,14,5);
// Projecting wings, with four short outside returns enclosing two courts.
for(const sign of [-1,1]){
 const west=sign<0;
 limestone(west?-73:62,-36,11,65,7,3,16);
 for(const y of [-36,20]){
  limestone(west?-92:73,y,19,9,7,5,2);
  limestone(west?-92:81,y<0?-27:13,11,7,7,3,2);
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
// 校史馆南面为低山墙和通高玻璃入口，北侧保留停车场。
const brick=rgb('a14f39'),brickShadow=rgb('733e35');
buildings.push([-62,-227,102,46,10]);
mark(-64,-229,106,50);shadow(-62,-227,102,46,10);
box(-62,-227,102,46,0,9.6,brick,brick,brickShadow);
for(let i=0;i<5;i++){
 const y=-227+i*9.2;
 face([[-62,y,9.6],[40,y,9.6],[40,y+9.2,13.4],[-62,y+9.2,13.4]],rgb('ba9c87'),grey);
 face([[-62,y,9.6],[-62,y+9.2,13.4],[-62,y+9.2,9.6]],brickShadow,grey);
 face([[-62,y+9.2,9.6],[40,y+9.2,9.6],[40,y+9.2,13.4],[-62,y+9.2,13.4]],rgb('577481'),ivory);
 for(let x=-61;x<40;x+=4)line([x,y+9.2,9.6],[x,y+9.2,13.4],metal);
}
for(let i=0;i<8;i++){
 box(-62.25,-225+5.4*i,.18,3.2,1.6,6,grey,glass,ink);
}
for(let i=0;i<18;i++){
 const x=-60+5.5*i;
 if(x> -28&&x<4)continue;
 box(x,-180.9,3.3,.25,1.65,6.3,ivory,glass,ink);
 line([x+1.65,-180.4,1.6],[x+1.65,-180.4,8],metal);
 line([x,-180.3,5.4],[x+3.3,-180.3,5.4],metal);
}
box(-27,-184,32,6,0,11,brick,brick,brickShadow);
face([[-27,-177.7,11],[5,-177.7,11],[-11,-177.7,15]],brick,white);
box(-19,-178,16,1,0,7.5,ivory,glass,slate);
for(let x=-19;x<=-3;x+=2)line([x,-176.8,0],[x,-176.8,7.6],metal);
if(!north)disk(-11,-177,4,4,rgb('ffca5b'),11.5);
// 图书馆，老馆南翼、北面两组高体量与中部采光顶。
for(const x of [-263,-190]){
 block(x,-361,40,80,8,4);
 for(let i=0;i<5;i++){
   box(x+1+i*8,-281,2,.8,1,31,ivory,brick,brickShadow);
   for(let k=0;k<7;k++)box(x+3.2+i*8,-280.95,5.55,.3,2+k*4,2.7,metal,glass,ink);
 }
}
block(-224,-361,35,20,8,4);
block(-224,-342,35,67,6,6);
for(let i=0;i<9;i++){
 const x=-224+i*4,top=j=>[j,-341,25.2+4*Math.sin((j+224)*Math.PI/36)];
 const a=top(x),b=top(x+4);
 face([a,b,[b[0],-278,b[2]],[a[0],-278,a[2]]],rgb('94b6b8'),ivory);
 for(let y=-338;y< -278;y+=4)line([x,y,a[2]],[x+4,y,b[2]],white);
}
for(const x of [-242,-171])block(x,-283,19,23,5,5);
block(-250,-265,110,22,4,5,true);
block(-217,-270,44,31,4,5,true);
for(const x of [-246,-158])block(x,-269,14,27,4,5,true);
for(let j=0;j<6;j++)box(-212,-237-j,34,1.3,0,.45+j*.32,ivory,grey,slate,grey);
box(-207,-241,24,3,2,10,ivory,glass,slate);
for(let j=0;j<6;j++)box(-207+j*4.6,-237.8,1.12,1,2,10,ivory,ivory,grey);
box(-209,-242,28,6,12,1.1,ivory,ivory,grey);
// South Gate. Hand-set bitmap lettering.
box(-16,175,32,4,0,1,ivory,grey,ink);
box(-15,176,30,2,1,5.7,ivory,rgb('e9dbbf'),grey);
const glyphs=['212 224 444 c98 540 24e 200 040 7fc 040 040','040 040 7fc 444 444 444 7fc 444 040 040 040','192 e8a 142 102 f92 30a 382 535 952 112 112','210 210 f7e 210 27c 342 e24 218 218 224 2c2','040 040 040 7fc 040 0a0 0a0 110 110 208 406','492 244 000 ffe 802 3f8 010 020 ffe 040 0c0'];
if(!north)glyphs.forEach((g,k)=>g.split(' ').forEach((w,i)=>{for(let j=0;j<12;j++)if(parseInt(w,16)&(2048>>j))stamp(...proj(-14+4.8*k+j*.40,178.4,6.1-i*.4),ink)}));
for(let x=-21;x<=21;x+=2)box(x,186,.6,.6,0,1,ivory,grey,ink);
for(const x of [-34,26]){
  box(x,175,8,6,0,3.5,ivory,glass,metal);
  box(x-.6,174.4,9.2,7.2,3.5,.7,metal,grey,slate);
}
for(let i=0;i<170;i++)disk(-16+32*rnd(),181+2*rnd(),1,1,pick([rust,tile,ridge,ivory]),.8);
// Secondary buildings. Heights and unlabelled infill are interpretive.
seed=672;
const groups=[
[-251,-70,110,22,5,1],[-252,-63,18,29,5,1],[-158,-63,18,29,5,1],
[-259,-5,102,21,4,0,1],[-255,13,29,13,4,0,1],[-183,13,24,17,4,0,1],
[-278,68,40,31,6,1],[-214,71,71,20,5,3],[-214,88,16,9,5,3],[-271,151,116,26,6,2],

[-436,-194,87,25,4,0,1],[-421,-140,75,24,5,5],[-441,-103,75,13,3,1],
[-434,-244,116,23,4,3],[-274,-420,78,23,6,3],[-171,-491,64,42,10,5],
[139,70,122,30,6,1],[141,47,20,31,6,1],[240,47,20,31,6,1],
[312,60,47,39,5,5],[374,44,53,19,5,3],[388,77,52,16,4,1],
[125,-134,42,27,4,1],[126,-68,40,22,4,3],[385,-268,97,53,6,0],
[333,-151,87,20,4,2],[335,-139,19,24,4,2],
[125,-263,104,34,6,1],[128,-215,97,28,5,5],[256,-261,42,69,5,3],
[124,132,106,59,2,3,0,8],[241,131,33,71,3,6]
];
groups.forEach(g=>block(...g));
for(let [x,y,w,d] of [[-453,-66,128,32],[-451,-3,123,40],[-451,69,128,42],[-459,144,130,40],[-662,69,159,42],[-658,142,149,28],[-657,1,148,29],[-454,-415,32,122],[-71,-416,148,53],[-66,-328,141,32],[108,-425,180,51],[111,-335,176,33],[331,-425,102,95],[511,-423,66,95],[510,-286,62,87],[-672,-513,176,51],[-448,-516,129,53],[-72,-497,145,41],[107,-502,182,50],[335,-510,102,46],[480,-512,90,43]]){

  const style=pick([0,1,2,3,5]),f=pick([4,4,5,6,7]);
  for(let j=0;j<d-14;j+=38)block(x,y+j,w,Math.min(21,d-j),f,style,style===0);
  if(w>80&&d>=51)block(x+w-18,y,18,d,f,style);
}
for(let [x,w] of [[-666,80],[-569,74],[-454,130],[-275,72],[-187,75],[-64,133],[116,74],[204,82],[331,107],[478,95]]){
  for(let y of [-615,-573])block(x,y,w,19,pick([5,6,7]),pick([0,2,3,5]));
}
// Arena and pavilion.
for(let i=0;i<7;i++){
  let h=Math.round(16*Math.sin((i+.5)*Math.PI/7))+5;
  box(383+18*i,133,18,85,0,h,facades[3][4],glass,metal,slate);
  for(let j=0;j<18;j+=3)line([383+i*18+j,133,h],[383+i*18+j,218,h],ivory);
}
function pavilion(x,y){
  pad(x-8,y-8,16,16);
  for(let a of [-5,5])for(let b of [-5,5])box(x+a,y+b,.8,.8,0,6,ivory,rust,deepTile);
  roof(x-7,y-7,14,14,6,4,true);roof(x-4,y-4,8,8,10,4,true);
  line([x,y,14],[x,y,16],ivory);
}
pavilion(410,-91);
