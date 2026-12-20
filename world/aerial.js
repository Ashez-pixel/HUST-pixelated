// Roof details are drawn over the same facades at every zoom. Keep plumbing
// and panel grids inside concave outlines and out of the open courts.
function aerialRoof(g,t){
 const {rings,roof,l,r,b}=g;
 const [top,joint,border]=colors({
  coral:'d86e57 b65d4d f6d9ac',ivory:'d9cdb3 beaf96 fff1cf',
  graphite:'52606b 45515a 909b9b',brick:'ba5540 9b4635 e8a177',
  hip:'908977 776f60 4c4542'
 }[roof]);
 capRings(rings,t+.1,top);
 if(roof==='hip'){
  const m=(g.t+b)/2,h=t+2.6;
  const a=[l,g.t,t],c=[r,g.t,t],d=[r,b,t],e=[l,b,t],p=[l+5,m,h],q=[r-5,m,h];
  face([a,c,q,p],joint);face([a,p,e],slate);face([c,d,q],grey);face([e,d,q,p],top);
  for(let i=l+5;i<r-5;i+=2)line([i,m,h],[i,b,t],rgb('998b75'));
  for(const [u,v] of [[a,p],[c,q],[e,p],[d,q],[p,q]])line(u,v,border,2);
  if(g.id==='H242')for(let i=0;i<6;i++)rect(l+23+i*3,m,2.6,2.8,glass,h+.1);
  return
 }
 const inside=(x,y)=>pointIn(x,y,rings[0])&&!rings.slice(1).some(p=>pointIn(x,y,p));
 const grid=roof==='coral'?5:roof==='ivory'?4:7;
 for(const vertical of [true,false]){
  const along=vertical?[g.t,b]:[l,r],across=vertical?[l,r]:[g.t,b];
  for(let i=across[0]+grid;i<across[1];i+=grid){
   let start=null;
   const p=j=>vertical?[i,j,t+.16]:[j,i,t+.16];
   for(let j=along[0];j<along[1]+1;j++){
    if(inside(...p(j)))start??=j;
    else if(start!==null){line(p(start),p(j-1),joint);start=null}
   }
  }
 }
 for(const ring of rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],c=ring[(i+1)%ring.length];
  line([...a,t+.32],[...c,t+.32],slate,2);
  line([...a,t+.4],[...c,t+.4],border)
 }
 if(roof==='coral'){
  const east=g.id==='H009';
  const routes=east?[
   [[344,-458],[365,-458],[365,-460],[419,-460],[419,-458],[477,-458]],
   [[356,-458],[356,-406],[340,-406]],[[429,-458],[429,-406],[475,-406]],
   [[467,-458],[467,-410],[477,-410]],[[381,-458],[381,-453]],[[412,-460],[412,-454]]
  ]:[[[241,-406],[242,-458],[291,-458]],[[242,-406],[291,-406]],[[267,-457],[267,-408]]];
  for(const path of routes)for(let j=1;j<path.length;j++){
   const a=path[j-1],c=path[j];
   line([...a,t+.54],[...c,t+.54],grey,2);line([...a,t+.61],[...c,t+.61],white);
   for(let f=.15;f<1;f+=.3)rect(a[0]+(c[0]-a[0])*f-.5,a[1]+(c[1]-a[1])*f-.5,1,1,white,t+.73)
  }
  for(const [x,y] of east?[[438,-462],[439,-410]]:[[236,-465],[236,-410]]){
   box(x,y,9,8,t+.32,2.4,white,concrete,grey,slate);
   for(const a of [x+1,x+4])box(a,y+2,2,3,t+2.8,.8,ivory,grey,metal,grey)
  }
  if(!east)rect(251,-450,12,36,glass,t+.48,grey)
 }else if(roof==='ivory'||roof==='graphite'){
  for(let x=l+3;x<r-6;x+=11){
   const y=g.t+2;
   if(![x,x+5].every(u=>inside(u,y)&&inside(u,y+5)))continue;
   if((Math.floor(x/11)+g.design.seed)%3===0)box(x,y,4,4,t+.4,1.3,ivory,concrete,grey,grey);
   else for(let i=0;i<3;i++)rect(x+i*1.7,y,1.5,3,roof==='ivory'?metal:grey,t+.46,blue)
  }
 }
}

function drawGrounds(){
 if(visible(-35,-328,273))centralParking();
 if(visible(404,-531,275,44)&&plan.construction)buildingSite();
 if(visible(585,-429,265)){
  // Two opposite courts with an open drive down their common centre.
  for(const s of [-1,1]){
   const x=s<0?512:607,a=s<0?550:598;
   rect(x,-448,52,39,rgb('c6b99e'),.09);
   rect(x+4,-440,32,23,rgb('657842'),.16,ivory);
   rect(x+6,-438,28,19,rgb('4c6638'),.21,grey);
   rect(x+9,-435,22,13,rgb('849640'),.25);

   box(a,-449,12,40,0,3.8,grass,grey,metal,grey);
   for(const y of [-445,-421]){
    rect(a+1,y,10,9,glass,3.91,ivory);
    for(let i=0;i<6;i++)rect(a+1,y+1+i*1.36,10,.46,white,4)
   }
  }
  for(const y of [-441,-420])for(const x of [576,590])rect(x,y,5,5,darkGrass,.25,ivory)
 }
 if(visible(408,-427,239)){
  const sand=rgb('c8bda9');
  rect(335,-450,119,53,sand,.1);
  for(let x=368;x<420;x+=5)line([x,-448,.15],[x,-402,.15],concrete);
  for(let y=-448;y< -402;y+=5)line([368,y,.15],[420,y,.15],concrete);
  rect(438,-449,15,37,rgb('3f5a33'),.23);
  for(const [x,y,w,d] of [[370,-447,12,7],[385,-448,17,5],[370,-432,16,7],
     [376,-422,6,10],[388,-420,8,12],[398,-421,7,15],[409,-421,8,16],[416,-447,5,13]]){
   box(x,y,w,d,.14,.48,rgb('728833'),metal,grey,ivory);
   rect(x+1,y+1,w-2,d-2,w%2?darkGrass:rgb('556e32'),.75);
   for(let i=1;i<w-1;i+=2)disk(x+i,y+1,2,1,jade,1.35)
  }
  for(let x=369;x<408;x+=3)line([x,-405,.14],[x,-398,.14],concrete);
  // Fan of stone steps facing the planting beds.
  for(let j=0;j<7;j++){
   const radius=16-j*1.36;
   const arc=Array.from({length:13},(_,k)=>{
    const a=(k-6)*.086;
    return [416-radius*Math.cos(a),-433+radius*Math.sin(a),.36+j*.3]
   });
   face([...arc,[415,-429,.36+j*.3],[415,-437,.36+j*.3]],sand,ivory)
  }
  rect(416,-439,1.5,12,water,.63,ivory);
  box(365,-402,43,5,0,3.5,blue,glass,metal,grey);
  for(let i=0;i<11;i++)rect(366+i*3.8,-402,.5,5,ivory,3.6)
 }
 if(visible(202,-332,163)){
  rect(165,-340,55,27,rgb('228ac4'),.15,white);
  for(let i=0;i<6;i++)line([166+8.6*i,-339,.23],[166+8.6*i,-314,.23],blue)
 }
}

function buildingSite(){
 const [x,y,r,b]=plan.construction;
 const [clay,sand,soil,fence,steel,ochre]=colors('b18a5b d1b381 947049 347971 506062 e5a335');
 rect(x,y,r-x,b-y,clay,.1,soil);
 rect(x+5,y+6,r-x-10,b-y-12,sand,.15);
 rect(343,-557,115,54,soil,.2,grey);
 rect(346,-553,109,46,rgb('b4a085'),.23);
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
  const a=349+11*i,c=-550+12*j;
  box(a,c,5,5,.27,.55,concrete,grey,slate,grey);
  for(const d of [1,3])line([a+d,c+2,1],[a+d,c+2,2.2],steel)
 }
 for(let i=0;i<6;i++)box(328,-566+i*11,8,9,.2,3,rgb('4e98aa'),ivory,metal,grey);
 for(let i=0;i<5;i++)box(463,-555+i*6,14,3,.22,1.12,i%2?jade:rust,grey,slate,grey);
 for(const [a,c,w,d] of [[x,y,r-x,.5],[x,y,.5,b-y],[r,y,.5,b-y],[x,b,119,.5],[x+132,b,31,.5]]){
  box(a,c,w,d,.13,2.5,ivory,fence,fence,metal)
 }
 // Temporary tower crane and safety hoarding, not a prediction of the new facade.
 const mast=394,v=-535;
 for(let j=0;j<9;j++){
  const h=4*j;
  for(const k of [0,2.5])line([mast+k,v,h],[mast+k,v,h+4],ochre,2);
  line([mast,v,h],[mast+2.5,v,h+4],rust)
 }
 box(mast-14,v-1,58,2,35,1.4,ochre,ochre,rust,rust);
 box(mast-13,v-1,6,2.5,36.6,2,grey,steel,grey);
 box(mast+2,v-1,3,3,32,3,white,steel,glass);
 for(const k of [-12,10,42])line([mast+1,v,42],[mast+k,v,36.5],slate);
 line([mast+1,v,36],[mast+1,v,42],ochre,2);
 line([mast+36,v,35],[mast+36,v,14],steel);
 disk(mast+36,v,2,2,ochre,14)
}

function centralParking(){
 const cars=colors('e6e3cf 465058 27343d e9e9d9 a3aaa8 b74b39 71879b d8dad3 324856');
 const asphalt=rgb('818587'),stripe=rgb('cecabb');
 capRings([plan.grounds.lot.ring],.09,asphalt);
 rect(-113,-372,82,29,rgb('747d43'),.12);
 // Long islands sit between the existing OSM drive centrelines.
 function row(x,y,n,horizontal,seed){
  for(let i=0;i<n;i++){
   const u=x+(horizontal?i*2.77:0),v=y+(horizontal?0:i*2.77);
   const w=horizontal?2:4.6,d=horizontal?4.6:2;
   line([u-.36,v-.36,.23],[u+(horizontal?0:w)-.36,v+(horizontal?d:0)-.36,.23],stripe);
   const key=seed*137+i*i*23+i*31;
   if(key%13<3)continue;
   const color=cars[key%cars.length];
   rect(u-.42,v-.35,w+.5,d+.46,slate,.29);
   box(u,v,w,d,.32,.73,color,metal,grey,slate);
   rect(u+w*.18,v+d*.18,w*.64,d*.64,glass,1.12);
   rect(u+w*(horizontal?.1:.31),v+d*(horizontal?.31:.1),w*(horizontal?.8:.38),d*(horizontal?.38:.8),color,1.25)
  }
 }
 for(const [i,x] of [-94,-73,-51,-29,-7,13,31].entries()){
  rect(x-1.5,-333,3,33,rgb('475e30'),.23,ivory);
  row(x-6.5,-332,12,false,2*i+1);
  if(i!==6)row(x+1.8,-332,12,false,2*i+2)
 }
 for(const [i,y] of [-370,-356,-346].entries())row(-21,y,20,true,36+i);
 row(-100,-345,23,true,55)
}
