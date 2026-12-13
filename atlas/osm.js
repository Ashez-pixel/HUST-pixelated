// WGS84 registration is approximate. Keep every unmatched trace for partial extracts.
function readOSM(raw){
 const nodes=new Map(),ways=[],units=[],roads=[],seen=new Set();
 function node(id,lat,lon){
  const xy=[X0+(Number(lon)-114.40805)*95980*metre,Y0+(30.51202-Number(lat))*110870*metre];
  if(id!=null)nodes.set(String(id),xy);
  return xy
 }
 if(raw.trimStart()[0]==='{'){
  for(const e of JSON.parse(raw).elements||[]){
   if(e.type==='node')node(e.id,e.lat,e.lon);
   if(e.type==='way'&&e.tags)ways.push({id:e.id,tag:e.tags,refs:e.nodes,geo:e.geometry?.map(a=>a&&node(null,a.lat,a.lon))});
  }
 }else{
  if(!/<osm[\s>]/.test(raw)||/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('请选择 OSM XML 或 Overpass JSON 文件');
  const doc=new DOMParser().parseFromString(raw,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('OSM 文件不完整');
  for(const e of doc.querySelectorAll('node'))node(e.getAttribute('id'),e.getAttribute('lat'),e.getAttribute('lon'));
  for(const e of doc.querySelectorAll('way')){
   const tag=Object.create(null),refs=[];
   for(const a of e.children){
    if(a.tagName==='nd')refs.push(a.getAttribute('ref'));
    if(a.tagName==='tag')tag[a.getAttribute('k')]=a.getAttribute('v');
   }
   ways.push({id:e.getAttribute('id'),refs,tag})
  }
 }
 const ok=p=>p&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<U&&p[1]>=0&&p[1]<V;
 for(const {id,refs,tag,geo} of ways){
  if(!/^\d+$/.test(id)||seen.has(String(id)))continue;
  seen.add(String(id));
  const pts=geo||refs?.map(i=>nodes.get(String(i)));
  if(!pts||pts.length<2||pts.length>12000)continue;
  if(tag.building&&tag.building!=='no'&&pts.length>=4&&pts.length<=2000&&pts.every(ok)){
   const [x,y]=pts[0],[a,b]=pts.at(-1);
   if(Math.hypot(x-a,y-b)>.15)continue;
   const p=pts.slice(1),cx=p.reduce((n,t)=>n+t[0],0)/p.length,cy=p.reduce((n,t)=>n+t[1],0)/p.length;
   if(!pointIn(cx,cy,plan.border)||p.some(t=>Math.hypot(t[0]-cx,t[1]-cy)>230))continue;
   const n=parseFloat(tag['building:levels']);
   units.push({p:[p],id:'W'+id,name:String(tag['name:zh']||tag.name||'').slice(0,48),levels:n>0&&n<=60?n:null});
  }else if(tag.highway&&tag.area!=='yes'&&tag.tunnel!=='yes'){
   const w=({primary:16,secondary:12,tertiary:9,residential:6,service:5,path:2,footway:2,steps:2,cycleway:3})[tag.highway]||5;
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];
    if(ok(a)&&ok(b)&&pointIn((a[0]+b[0])/2,(a[1]+b[1])/2,plan.border)&&Math.hypot(a[0]-b[0],a[1]-b[1])>.1)roads.push([w,...a,...b])
   }
  }
  if(roads.length>45000||units.length>5000)throw Error('范围太大，请按片区导出');
 }
 if(!units.length&&!roads.length)throw Error('没有找到红圈内的闭合建筑或道路，请检查范围及节点');
 const n=units.length,mask=new Uint8Array(U*V);
 for(const u of units)scan(u.p,k=>mask[k]=1);
 baseUnits.forEach(v=>{
  const p=v.p;
  let area=0,overlap=0;
  scan(p,k=>{area++;overlap+=mask[k]});
  if(overlap<area*.31&&!seen.has(String(v.way)))units.push(v)
 });
 // Source geometry takes precedence at shared pixels.
 units.push(...units.splice(0,n));
 return {units,roads,n};
}
