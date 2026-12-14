// Photographic elevations, in metres in the same space as the OSM rings.
// Dimensions of terraces, upper floors and unphotographed returns are estimates.
// The same volumes drive occlusion, picking, north plan and all oblique views.
function eastMasses(g){
 const p=g.rings[0],parts=[];
 const add=(role,ring,base,top,levels=0)=>parts.push({role,ring,base,top,levels});
 const block=(role,x,y,w,d,base,top,n)=>add(role,[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],base,top,n);
 switch(g.id){
 case 'H031':
  // Leave a real opening below the crest. Retain the dogleg and the north bar.
  add('dorm',[...p.slice(0,11),[1785,-686],[1785,-674.65],...p.slice(17)],0,19.6,6);
  add('dorm',[[1790,-686],...p.slice(11,17),[1790,-674.6]],0,19.6,6);
  block('gate',1784.8,-685.9,5.4,11.4,17.8,19.7);
  break;
 case 'H029':
  add('canteen',p,0,11.4,2);
  break;
 case 'H066':{
  // Looking south from the north pavement, the blue entrance is on the left.
  const {setback,sideInset,podium,top}=g.design.section;
  block('service',1679,-97,18.6,15,0,podium);
  block('entry',1700,-97.3,20.2,15.3,0,podium+.65);
  block('lower',1679,-86.8,41.2,32.2,0,podium,2);
  block('fins',1679+sideInset,-97+setback,41.2-sideInset*2,42.2-setback,podium,top,3);
  block('crown',1681+sideInset,-95.2+setback,37.2-sideInset*2,38.6-setback,top,top+3.3);
  break
 }
 case 'W1228689191':{
  // Split the original connected outline at the four bridge anchors.
  const link=[p[8],p[9],p[31],p[32]];
  add('bridge',link,4.55,6.2);
  add('canopy',link,10.1,10.68);
  const west=[...p.slice(0,9),...p.slice(32)];
  const east=[...p.slice(9,21),...p.slice(23,32)];
  add('base',west,0,11.9,2);add('base',east,0,11.9,2);
  add('ribbon',west,11.9,36.7,6);
  add('ribbon',east,11.9,28.45,4);
  add('foyer',[p[20],[1616.1,-257.9],[1624.8,-223.3],p[23]],0,4.35);
  add('theatre',p.slice(20,24),4.35,15.4);
  add('ribbon',[p[11],p[16],p[17],p[19],p[20],p[23],[1588,-210],[1573,-207],p[31]],28.45,32.57,1);
  add('ribbon',[p[11],p[16],p[17],p[19],[1561,-248]],32.57,36.7,1);
  break
 }
 default:return null
 }
 return parts
}
