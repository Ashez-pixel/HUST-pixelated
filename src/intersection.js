// Sample the boulevard after paving, before buildings and planting.
// The near scene is aligned with the main facade, unlike the WGS84 atlas.
const closeRoad=roadPaint(true,D);
function paintFrontage(){
 const {data,X,Y,S,B,A}=closeRoad;
 const veranda=colors('d3c6a8 c5b89c cec0a3'), verge=colors('77954f 8ba954 85a253');
 for(let j=0;j<H;j++){
  for(let i=0;i<W;i++){
   const a=(north?(i-ox)/2:(i-ox)/4-(j-oy)/2)/D,b=(north?(j-oy)/2:(i-ox)/4+(j-oy)/2)/D;
   if(a< -705||a>589||b<186||b>433)continue;
   const x=junction[0]+metre*(cs*a-sn*(b-242)),y=junction[1]+metre*(sn*a+cs*(b-242));
   const u=Math.round((x-X)*S),v=Math.round((y-Y)*S);
   let c=u>=0&&u<B&&v>=0&&v<A?data[v*B+u]:0;
   const south=axisY(x,eastbound),northEdge=axisY(x,westbound);
   if(c)mask[ix(a,b)]=1;
   if(!c){
    const r=Math.abs(a);
    if(y>south+11){
     const southwest= x>450&&x<555?Math.abs(x-502)<16 : x>660&&x<770?Math.abs(x-717)<14:false;
     // Trim to the outside of the slip lanes and tram alignment.
     const reach= b<258?105:Math.max(0,325-b);
     const left=-41-.0075*reach*reach, right=31+.009*reach*reach;
     if(!southwest&&(a<left||a>right||b>355)||y>south+84){pixels[j*W+i]=0;continue}
     const sidewalk=a>15&&a<19||a< -17&&a> -21;
     c=sidewalk?veranda[0]:verge[(Math.floor(a*17+b*33)+50000)%29?1:0];
    }
    else if(r<42&&b<=242||y>=northEdge-15)c=veranda[(Math.round(a*.6)+Math.round(b*.6)+900)%9===0?1:0];
    else if(b>259)c=verge[1];
    else continue;
   }
   pixels[j*W+i]=c;
  }
 }
 // Pedestrian paving off the tips of both slip islands.
 for(const d of [-1,1]){
  path([[d*52,262],[d*39,268],[d*29,275],[d*22,286],[d*19,300],[d*19,340]],4,concrete);
 }
 for(let j=0;j<6;j++){
  const h=276+j*11;
  const xx=24+Math.max(0,299-h)*.42;
  trees.push([xx,h,'garden',6+(j%3),3.4]);
  trees.push([-xx-9,h,'garden',7+(j%2),3.8]);
 }
 for(let x of [-139,-122,-106,-94,-80,75,88,104,119,135]){
   const y=x<0?264:261;
   trees.push([x,y,'garden',7+Math.abs(x)%3,3.4]);
 }
 // Gate apron, sidewalk joints and the line of security bollards.
 for(let x=-32;x<=32;x+=4)line([x,187,.08],[x,214,.08],rgb('bcaf95'));
 for(let y=190;y<215;y+=4)line([-33,y,.09],[33,y,.09],rgb('bcaf95'));
 for(let d of [-1,1]){
  rect(d*38-3,188,6,28,darkGrass,.1,concrete);
  for(let y=191;y<215;y+=8)trees.push([d*38,y,'garden',5.5,3.7])
 }
 // A low wall follows the original way vertices, with holes at gates.
 for(const wall of plan.walls)for(let i=1;i<wall.length;i++){
  const [u,v]=wall[i-1],[x,y]=wall[i];if(Math.min(y,v)<1610||Math.max(x,u)>1480)continue;
  const D=Math.ceil(Math.hypot(u-x,v-y));
  for(let k=0;k<D;k++){
   const gx=u+(x-u)*k/D,gy=v+(y-v)*k/D;
   const [a,b]=nearGate(gx,gy);
   if(a< -690||a>567||Math.abs(a)<48||b<188||plan.gates.some(([tx,ty])=>Math.hypot(gx-tx,gy-ty)<6))continue;
   if(mask[ix(a,b)])continue;
   box(a,b,1.5,.65,0,1.9,rgb('efe1be'),rgb('a48c72'),rgb('6a6258'));
   if(k%6===0)box(a,b-.22,1,1,0,2.6,ivory,rgb('96664c'),slate)
  }
 }
}
paintFrontage();
// Signal nodes locate the controlled approaches. They are not pole surveys.
function signal(x,y,dx,dy,dual=false){
 const pole=rgb('374954'),rim=rgb('1d2c34'),bright=rgb('cad1bf');
 const z=6.2;
 box(x-.48,y-.48,.96,.96,0,.58,concrete,slate,pole);
 line([x,y,.5],[x,y,z+.6],pole,2);line([x+.45,y,.5],[x+.45,y,z+.6],bright);
 line([x,y,z],[x+dx,y+dy,z],pole,2);line([x,y,z+.48],[x+dx,y+dy,z+.48],bright);
 line([x,y,z-1.4],[x+dx*.38,y+dy*.38,z],pole);
 if(north){
  for(let k=0;k<3;k++)disk(x+dx*.84+k*.88,y+dy*.84,1,1,[rgb('e44e30'),rgb('ffc251'),rgb('33865d')][k],z+.75);
  return
 }
 for(let f of dual?[.56,.94]:[.87]){
  const [a,b]=proj(x+dx*f,y+dy*f,z+.25);
  for(let j=0;j<9;j++)for(let i=-2;i<=2;i++)stamp(a+i*D,b+j*D,z+.6,i===-2||j===8?pole:rim);
  for(let i=0;i<3;i++){
   const go=dy===0;const col=i===0?rgb(go?'843932':'ff5535'):i===1?rgb('876540'):rgb(go?'34db94':'236554');
   for(let k=0;k<2;k++)for(let l=0;l<2;l++)stamp(a+k*D-D,b+D+i*2.5*D+l*D,z+.8,col)
  }
 }
}
for(const [x,y]of signalPoints){
 const [a,b]=nearGate(x,y);if(a< -685||a>585)continue;
 if(Math.abs(a)<90){
  if(a<0)signal(a,262,0,-14,true);
  else if(b<244)signal(a,222,0,13,true);
  else if(b>270)signal(a+3,b,-4,-4);
  else signal(17,b+4,-13,0,true)
 }else if(b>225)signal(a,b+(b>255?8:-8),0,b>255?-8:8)
}
for(const x of [-126,-88,-57,55,88,126]){
 const y=219;
 lamps.push([x,y]);
 if(Math.abs(x)>70)trees.push([x,y-5,'plane',15+Math.abs(x)%4,7.5])
}
