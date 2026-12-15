// Surveyed rings are retained. The oblique west-campus street grid has a
// separate local frame, in metres, for roof and street furniture placement.
const WC=Math.cos(.26),WS=Math.sin(.26);
function westPoint(x,y,z){return [x*WC+y*WS-710,y*WC-x*WS-253,z]}
function westGrid(x,y){return [(x+710)*WC-(y+253)*WS,(y+253)*WC+(x+710)*WS]}
function westMasses(u){
 const {kind,h,n}=u.west,parts=[{role:kind,ring:u.rings[0],base:0,top:h,levels:n}];
 function block(role,x,y,w,d,base,top,levels=0){
  const ring=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(q=>westPoint(...q).slice(0,2));
  parts.push({role,ring,base,top,levels})
 }
 const hut=(x,y,w,d,r=3.3)=>block('hut',x,y,w,d,h,h+r);
 const stair=(x,y,w,d,r=3.3)=>block('stair',x,y,w,d,0,h+r,n);
 switch(u.id){
  case 'W103495739': {
   // Split both long edges at the same fractions, retaining all OSM corners.
   const [nw,sw,se,ne]=u.rings[0];
   const split=(a,b,t)=>t===0?a:t===1?b:a.map((v,i)=>v+(b[i]-v)*t);
   const {fraction,levels:low}=u.west.wing;
   const cuts=[0,fraction,1-fraction,1].map(t=>[split(nw,ne,t),split(sw,se,t)]);
   return [low,n,low].map((levels,j)=>({
    role:kind,ring:[...cuts[j],cuts[j+1][1],cuts[j+1][0]],
    levels,base:0,top:h*levels/n,section:j
   }))
  }
  case 'H025':
   stair(-43,-162,8,4,4.5);stair(-10,-162,8,4,4.5);
   hut(4,-199,16,11,4.6);hut(18,-184,8,11,1.25);break;
  case 'H052':
   block('sand',-137,-262,46,26,h,h+7,2);hut(-101,-224,11,9,3.4);hut(-134,-240,7,22,2);break;
  case 'H036':
   hut(-132,-193,42,5,2.8);hut(-92,-193,7,9,4.2);hut(-132,-189,6,11,2.8);
   stair(-132,-178,7,14,3);hut(-133,-162,7,9,2.8);break;
  case 'H111':hut(75,-138,9,12,4.7);hut(92,-178,14,7,2);break;
  case 'H285':hut(49,-198,16,9,2.5);break;
  case 'H323':hut(84,-252,18,4,1.8);break;
  case 'H130':stair(22,-245,8,7,2.5);stair(59,-245,8,7,2.5);break;
  case 'W105246712':stair(20,-294,9,7,2.6);stair(58,-295,9,7,2.6);break;
  case 'H143':stair(-49,-244,8,7,2.5);stair(-19,-244,8,7,2.5);break;
  case 'H123':hut(-67,-297,11,10);hut(-27,-298,11,10);break;
  case 'H584':hut(-114,-294,7,8);break;
  case 'H299':hut(-158,95,4,5);break;
  case 'H064':hut(-164,212,7,12,4.7);hut(-156,212,29,4,2.8);break;
  case 'H085':hut(-11,220,43,7,3.6);
   block('link',-32.5,223,16,15,3.8,26.3,6);break;
  case 'H038':
   block('strips',-95,206,63,19,h,h+14,3);hut(-47,228,15,17,2.3);break;
  case 'W105249137':hut(-95,159,11,8,3.4);break;
  case 'H116':hut(66,159,35,6,3.2);break;
 }
 return parts
}
