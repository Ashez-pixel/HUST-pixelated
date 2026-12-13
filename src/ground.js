// Paths and block layout. Numbers in this file are local metres.
const avenues=[],trees=[],lamps=[],traffic=[],buildings=[];
function street(points,w=10,main=false){
  avenues.push([points,w,main]);
}
const concrete=rgb('d3c8aa'),sand=rgb('eddaae'),darkGrass=rgb('69954d');
function pond(p){
  const [cx,cy]=p.reduce(([a,b],[x,y])=>[a+x/p.length,b+y/p.length],[0,0]);
  for(const [r,c] of [[1.11,pave],[1.055,rgb('506950')],[1,rgb('328586')],[.92,water]]){
    const q=p.map(([x,y])=>[cx+(x-cx)*r,cy+(y-cy)*r]);
    for(let i=0;i<p.length;i++)face([[cx,cy],q[i],q[(i+1)%p.length]],c);
  }
  for(let x=cx-120;x<cx+120;x++)for(let y=cy-95;y<cy+95;y++){
    // The planting mask belongs to world space. Never read the projected
    // water colour to decide which bank a trunk occupies.
    let inside=false;
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[u,v]=p[j];
      if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))inside=!inside;
    }
    if(inside){
      mask[ix(x,y)]=2;
      const [a,b]=proj(x,y);
      if(rnd()<.023)for(let k=0;k<rnd()*7;k++)put(a+D*k,b,0,rnd()<.3?rgb('a7e1ca'):rgb('6bc1b4'));
    }
  }
}
seed=419;
pond([[183,-101],[211,-129],[247,-125],[265,-137],[303,-126],[322,-96],[299,-69],[268,-72],[239,-53],[210,-63],[199,-80]]);
pond([[333,-85],[359,-99],[381,-88],[412,-87],[428,-53],[410,-33],[399,-9],[370,-14],[356,-45],[330,-54]]);
pond([[-434,-377],[-394,-416],[-340,-393],[-320,-378],[-314,-337],[-356,-325],[-381,-340],[-417,-330]]);
seed=1037;
function stadium(x,y,a,b){
  mark(x-a-7,y-b-7,2*a+14,2*b+14);
  for(let j=0;j<15;j++){
    let R=a+4-j,pts=[];
    for(let k=0;k<80;k++){
      const t=(k+.5)*Math.PI/40;
      pts.push([x+R*Math.cos(t),y+R*Math.sin(t)+(k<40?b-a:a-b)]);
    }
    face(pts,j<3?concrete:j<14?rgb('be6250'):darkGrass,j>3&&j%2?rgb('f7c3a0'):undefined);
  }
  for(let i=-6;i<6;i++)rect(x-31,y+8*i,62,8,i%2?rgb('74aa56'):rgb('7eb55f'));
  rect(x-31,y-48,62,96,darkGrass,0,ivory);
  for(let k=-5;k<=5;k+=2)rect(x-30,y+k*8,60,8,rgb('77a953'));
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
stadium(521,22,51,93);stadium(-566,-308,49,92);
for(let x of [-676,-648,-620,-592,-564])for(let y of [-170,-129,-88]){
  pad(x,y,26,38,rgb('b45e45'));rect(x+3,y+4,20,30,rgb('618f80'),0,white);line([x+3,y+19],[x+23,y+19],white);
}
// Southern carriageways are sampled from the shared OSM plan below.
street([[-705,-150],[-439,-153],[-317,-151],[-267,-148],[82,-144],[157,-155],[264,-163],[461,-169],[589,-173]],14,true);
street([[-705,-444],[-310,-446],[-75,-433],[199,-437],[589,-453]],12,true);
street([[-704,-19],[-300,-21],[-135,-20],[-100,-28]],9);
street([[-704,49],[-301,51],[-109,56],[-83,40],[-57,36],[-48,27],[48,27],[57,36],[81,40],[126,43],[156,36],[274,33],[457,24]],10);
street([[-700,121],[-478,127],[-319,123],[-249,120],[-227,103],[-172,103],[-145,137],[-109,139]],8);
path([[-109,139],[-80,139],[-69,135],[-48,135]],3.5,concrete);
street([[-494,-260],[-459,-263],[-298,-266]],9);
street([[-705,-528],[-326,-535],[52,-519],[589,-526]],10);
street([[-685,-630],[-684,-446],[-680,-195],[-690,187]],8);
street([[-478,-633],[-473,-443],[-466,-266],[-469,-151],[-478,127],[-480,195]],12,true);
street([[-300,-633],[-296,-448],[-298,-266],[-299,-151],[-301,51],[-308,202]],11,true);
street([[-84,-633],[-91,-433],[-93,-276],[-98,-146],[-100,-28],[-109,57],[-109,143],[-118,211]],12,true);
street([[95,-634],[91,-438],[91,-287],[98,-146],[106,-28],[126,43],[108,152],[105,222]],11,true);
street([[311,-634],[306,-440],[316,-300],[319,-165],[327,-92],[324,-51],[297,30],[308,127],[302,231]],9);
street([[458,-635],[465,-448],[494,-314],[494,-169],[458,-168],[454,26],[455,114]],9);
street([[-91,-282],[160,-284],[453,-314],[589,-314]],9);
street([[-295,-384],[-93,-383]],6);
street([[-293,-210],[-264,-210]],5);
street([[-469,-78],[-300,-82],[-98,-91]],6);
street([[-99,-87],[103,-89],[184,-86]],7);
street([[7,-281],[6,-233]],5);
street([[-92,-343],[91,-345],[310,-352]],6);
street([[-471,-204],[-300,-207]],6);
street([[125,114],[296,115],[452,102],[589,106]],8);
street([[106,-30],[168,-23],[229,-29],[277,-34],[324,-51]],6);

street([[-48,27],[-48,135],[-48,205]],7);
street([[48,27],[48,138],[48,208]],7);


street([[-287,52],[-284,127]],5);
for(let layer=0;layer<4;layer++){
  for(const [p,w,main] of avenues){
    path(p,w+[5,4,1,0][layer],[rgb('6b785f'),concrete,rgb('575d63'),w<=6?rgb('aba99b'):road][layer],layer===0);
    if(layer!==3)continue;
    for(let i=1;i<p.length;i++){
      const [x,y]=p[i-1],[u,v]=p[i],D=Math.hypot(u-x,v-y),a=(u-x)/D,b=(v-y)/D;
      const at=(t,s)=>[x+a*t-b*s,y+b*t+a*s];
      if(main)for(let t=7;t<D-5;t+=9)for(let s of w>25?[-10,-5,0,5,10]:[0])line(at(t,s),at(t+4,s),s===0?rgb('f6d792'):ivory);
      if(main&&D>50)for(let j=0;j<6;j++)for(let k=0;k<2;k++)line(at(11+j*1.5+k*.32,-w/2+.6),at(11+j*1.5+k*.32,w/2-.6),ivory);
      // 主路冠心向车道伸展。广场留给独立的雪松阵列。
      const boulevard=w>=9&&w<25;
      for(let d of [-1,1])for(let t=8+rnd()*3;t<D-5;t+=boulevard?9.2+rnd()*1.7:12+rnd()*2){
        const [tx,ty]=at(t,(w/2+3.6)*d);
        if(Math.abs(tx)<59&&ty>=30&&ty<191)continue;
        if(Math.abs(tx)<81&&ty>=16&&ty<38)continue;
        if(tx> -216&&tx< -174&&ty> -246&&ty< -155)continue;
        const height=boulevard?13+rnd()*6.7:9+rnd()*5;
        const reach=boulevard?Math.min(w*.33,3.9):1;
        trees.push([tx,ty,boulevard?'plane':'broad',height,boulevard?7.5+rnd()*2.9:4.4+rnd()*2.7,b*reach*d,-a*reach*d]);
      }
      for(let t=21;t<D-7;t+=36)lamps.push(at(t,w/2+1));
      if(D>70)traffic.push([at(0,w*.24),at(D,w*.24),w]);
    }
  }
}
// South forecourt. The two concentric designs have separate centres.
function ellipse(x,y,a,b,c,z=0){
  face(Array.from({length:72},(_,i)=>[x+a*Math.cos(i*Math.PI/36),y+b*Math.sin(i*Math.PI/36),z]),c);
}
pad(-34,32,68,156,rgb('dfd6c0'));pad(-60,10,120,11,concrete);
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
pond([[-233,124],[-219,113],[-193,111],[-176,126],[-181,139],[-197,144],[-213,143],[-228,140]]);
seed=2026;
// 老馆门前的中央步道、草坪与两侧列植。
pad(-250,-241,110,28,concrete);
for(let x of [-247,-181]){
  rect(x,-237,38,22,darkGrass,0,ivory);
  rect(x+1,-236,36,20,rgb('9ebc63'));
  for(let k=0;k<4;k++)trees.push([x+4+k*10,-232,'garden',4.2+rnd()*1.3,2.4]);
}
for(let x of [-260,-131])for(let i=0;i<6;i++)trees.push([x,-252+i*8,'conifer',14+rnd()*4,4.4]);
// Fountain court on the library axis. The exact bed edges are estimated.
pad(-248,-216,106,54,concrete);
for(let x of [-244,-176]){
  rect(x,-215,30,50,rgb('759c48'),0,ivory);
  rect(x+1,-214,28,48,rgb('96b45a'));
  for(let j=0;j<5;j++)trees.push([x+15,-211+10*j,'garden',5.6,3.4]);
}
for(let d of [-1,1])for(let j=0;j<6;j++)trees.push([-195+d*60,-203+9*j,'conifer',15+rnd()*4,4.5]);
for(let r of [18,16,15,13])ellipse(-195,-190,r,r,[concrete,ivory,slate,water][[18,16,15,13].indexOf(r)],.1+(18-r)*.11);
for(let j=0;j<12;j++){
 const t=j*Math.PI/6;
 for(let i=0;i<17;i++){
   const r=9-i*.33;
   const px=-195+r*Math.cos(t),py=-190+r*Math.sin(t);
   put(...proj(px,py,.9+i*(16-i)*.051),i%3?ivory:rgb('b2ebdf'));
 }
}
for(let r of [3,2,1])ellipse(-195,-190,r,r,ivory,1+(3-r)*.7);
if(!north)for(let k=-3;k<=3;k++){
  const z=11-Math.abs(k)*1.9;
  line([-195+k*.39,-190,1],[-195+k*.36,-190,z],k%2?rgb('c4e9e4'):white);
  for(let j=0;j<5;j++)put(...proj(-195+k*.48,-190,z+j*.4),j%2?white:rgb('b2e3ea'));
}
for(const x of [-242,-148])for(let i=0;i<4;i++)trees.push([x,-210+i*13,'conifer',17+i%3,5.5]);
pad(-68,-184,119,32,concrete);
// Ground controls around the central axis. Paths sit below the canopy.
for(let k=0;k<16;k++){
 const a=k*Math.PI/8;
 line([4*Math.sin(a),140+4*Math.cos(a),.2],[29*Math.sin(a),140+29*Math.cos(a),.2],rgb('cbbda9'));
}
for(const d of [-1,1]){
 path([[d*42,-13],[d*42,-42],[d*19,-64],[d*19,-82]],3.5,concrete);
 path([[d*19,-92],[d*19,-115],[d*8,-136]],3.5,concrete);
 path([[d*88,-53],[d*42,-42]],2.5,concrete);
}
path([[-91,-110],[-21,-115],[20,-115],[90,-109]],2.5,concrete);
{const [metal,grey,glass]=colors("67868e 757e7e 305066");
for(let x of [-74,14]){
 pad(x,-273,59,37,rgb('a19e93'));
 for(let j=0;j<4;j++)for(let i=0;i<18;i++){
   const u=x+2+i*3.05,v=-271+9.2*j;
   if(i%6===0){
     rect(u,v,2.95,5,darkGrass);trees.push([u+1.5,v+2,'garden',6.8,3.8]);continue;
   }
   line([u,v],[u,v+5],ivory);
   if(rnd()<.6){
     const paint=pick([ivory,slate,rgb('a54335'),metal,white,grey,glass]);
     box(u+.5,v+.5,2.1,4,.05,1.05,glass,paint,slate);
     box(u+.6,v+1.35,1.9,2.2,1.1,.47,paint,glass,slate);
   }
 }
}
}
