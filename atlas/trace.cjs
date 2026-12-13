// Digitize map features in their native reference grid. No imagery is embedded.
const fs=require('fs');
const data=fs.readFileSync(process.argv[2]), W=2822,H=1962,N=W*H;
if(data.length!==N*3)throw Error('Expected 2822×1962 sRGB measurement array');
const border=[[970,228],[917,198],[807,148],[737,108],[664,98],[606,104],[499,154],[456,163],[402,215],[388,266],[409,350],[450,416],[529,451],[572,460],[624,438],[667,435],[684,455],[703,543],[692,614],[650,674],[608,800],[562,853],[478,902],[445,941],[391,962],[396,1024],[285,1069],[190,1156],[144,1258],[126,1380],[141,1442],[195,1497],[240,1518],[320,1534],[346,1706],[389,1739],[492,1745],[628,1741],[813,1719],[1003,1722],[1039,1718],[1212,1746],[1468,1775],[1617,1768],[1667,1695],[1683,1599],[1683,1459],[1707,1371],[1717,1226],[1757,1148],[1786,1133],[1811,1132],[1827,1146],[1824,1175],[1796,1271],[1782,1392],[1766,1533],[1790,1543],[2009,1537],[2087,1554],[2129,1580],[2122,1816],[2212,1810],[2340,1828],[2636,1823],[2652,1805],[2646,1746],[2608,1662],[2585,1526],[2607,1483],[2694,1391],[2762,1304],[2796,1144],[2774,1087],[2655,1020],[2593,927],[2510,896],[2484,871],[2386,885],[2421,833],[2411,766],[2285,746],[2152,734],[2045,729],[1935,709],[1862,701],[1898,656],[1924,559],[1919,513],[1860,444],[1811,398],[1730,353],[1553,300],[1436,266],[1322,245],[1217,230],[1008,207],[965,214]];
const grid=new Uint8Array(N);
function fill(p,cb){
 for(let y=Math.min(...p.map(q=>q[1]));y<=Math.max(...p.map(q=>q[1]));y++){
  let xx=[];
  for(let i=0;i<p.length;i++){
   const [x,v]=p[i],[u,w]=p[(i+1)%p.length];
   if((v>y)!=(w>y))xx.push(Math.round(x+(u-x)*(y-v)/(w-v)));
  }
  xx.sort((a,b)=>a-b);
  for(let i=0;i<xx.length;i+=2)for(let x=xx[i];x<xx[i+1];x++)cb(x,y)
 }
}
const counts=new Map();
fill(border,(x,y)=>{
 const k=y*W+x, c=data.readUIntBE(k*3,3),r=c>>16,g=c>>8&255,b=c&255;
 counts.set(c,(counts.get(c)||0)+1);
 let f=0;
 if(Math.abs(r-68)<6&&Math.abs(g-93)<5&&Math.abs(b-124)<7)f=1;
 else if(r<17&&g>=74&&g<110&&b<108)f=2;
 else if(r<43&&b>104&&g<70)f=3;
 else if(r>=77&&r<99&&g-r>=6&&g-r<=16&&b-g>=12&&b-g<=25)f=4;
 else if(r>=100&&r<=122&&g-r>=10&&g-r<=18&&b-g>=14&&b-g<=25)f=5;
 grid[k]=f;
});
console.log([...counts].sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,n])=>[k.toString(16),n]));
function simplify(p,e){
 let a=p[0],b=p[p.length-1],u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v||1,m=e*e,at=0;
 for(let i=1;i<p.length-1;i++){
  const x=p[i][0]-a[0],y=p[i][1]-a[1],s=Math.max(0,Math.min(1,(x*u+y*v)/l)),q=(x-u*s)**2+(y-v*s)**2;
  if(q>m){m=q;at=i}
 }
 return at?[...simplify(p.slice(0,at+1),e).slice(0,-1),...simplify(p.slice(at),e)]:[a,b]
}
function outline(f,min,e){
 const edges=new Map();
 function add(a,b){if(!edges.has(a))edges.set(a,[]);edges.get(a).push(b)}
 for(let i=0;i<N;i++)if(grid[i]===f){
  if(grid[i-W]!==f)add(i,i+1);
  if(grid[i+1]!==f)add(i+1,i+W+1);
  if(grid[i+W]!==f)add(i+W+1,i+W);
  if(grid[i-1]!==f)add(i+W,i)
 }
 let arr=[];
 for(let [first] of edges){
  while(edges.get(first).length){
   let p=[],i=first,area=0;
   do{
    const a=i%W,b=i/W|0;p.push([a,b]);
    i=edges.get(i).pop();area+=(a*(i/W|0)-b*(i%W))/2
   }while(i!==first)
   if(Math.abs(area)<min)continue;
   let q=simplify([...p,p[0]],e).slice(0,-1);
   if(q.length<3)continue;
   const w=Math.max(...q.map(a=>a[0]))-Math.min(...q.map(a=>a[0])),h=Math.max(...q.map(a=>a[1]))-Math.min(...q.map(a=>a[1]));
   if(f===1&&(w<4||h<4||Math.abs(area)<w*h*.105))continue;
   arr.push({area,q})
  }
 }
 return arr.sort((a,b)=>b.area-a.area)
}
function inside([x,y],p){
 let hit=false;
 for(let j=p.length-1,i=0;i<p.length;j=i++){
  let [a,b]=p[i],[c,d]=p[j];
  if((b>y)!=(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit
 }
 return hit
}
function rings(f,min,e){
 const contours=outline(f,min,e),polys=contours.filter(a=>a.area>0).map(a=>[a.q]);
 for(let {q,area} of contours)if(area<0){
   const a=polys.findLast(p=>inside(q[0],p[0]));if(a)a.push(q);
 }
 return polys
}
const buildings=rings(1,42,1.32),green=rings(2,150,2.8),water=rings(3,100,2.5);
console.log({buildings:buildings.length,green:green.length,water:water.length});
const map={border,buildings,green,water};

// Retain connected street pixels as runs. Streets in the supplied reference
// can be one pixel across, so simplifying them as polygons loses branches.
const roads=[];
for(let i=0;i<N;i++){
 let f=grid[i];if(f<4)continue;
 const a=i;while(grid[i+1]===f)i++;
 if(i-a<2&&!grid[a-W]&&!grid[a+W])continue;
 roads.push(a*2+f-4,i-a+1);
}
map.streets=roads;
fs.writeFileSync(process.argv[3]||'atlas/layout.new.json',JSON.stringify(map));
console.log(roads.length/2,'spans')
