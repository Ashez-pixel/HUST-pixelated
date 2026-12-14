// A dependency-free test of the actual bundled script with an in-memory DOM.
// This checks the camera and gesture logic, not browser layout.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/pixel-hust-v05.html','utf8');
const code=html.match(/<script>([\s\S]+)<\/script>/)[1];
let next,ctx={putImageData(){},drawImage(_,x,y,w,h){ctx.bounds=[x,y,w,h]},fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},stroke(){},fill(){}};
const element=()=>({children:[],style:{},dataset:{},replaceChildren(){this.children=[]},firstElementChild:{},classList:{toggle(k,v){this[k]=v},contains(k){return this[k]}},
  setAttribute(k,v){this[k]=v},append(e){this.children.push(e)},blur(){},showModal(){this.open=true},close(){this.open=false},remove(){this.gone=true},setPointerCapture(){},
  getContext(){return ctx},addEventListener(k,f){this[k]=f}});
const nodes={};
for(let [,id] of html.matchAll(/ id="([^"]+)"/g))nodes[id]=element();
const window=element(),document={getElementById:id=>nodes[id],createElement:element};
const frame=()=>{next(1000)};
function run(w,h){
  let scene;
  Function('innerWidth','innerHeight','window','document','matchMedia','requestAnimationFrame','ImageData','observe',
    code.replace(':paint(north,vegetation));',':observe(paint(north,vegetation)));'))(w,h,window,document,()=>({matches:false}),cb=>{next=cb},class{},result=>(scene=result));
  frame();frame();frame();
  const {view,places,labels,plus,fit,home,choose,caption,motion}=nodes;
  assert(nodes.loading.gone&&nodes.list.children.length===30);
  const width=()=>ctx.bounds[2],base=width();
  assert(width()>0);
  choose.onclick();assert(places.classList.open);
  nodes.next.onclick();frame();assert.equal(caption.textContent,'南一楼');
  for(let i=0;i<30;i++){nodes.list.children[i].onclick();frame();assert(ctx.bounds.every(Number.isFinite))}
  labels.onclick();assert.equal(labels['aria-pressed'],'true');
  home.onclick();frame();assert.equal(base,width());
  plus.onclick();frame();assert(width()>base);
  const start=ctx.bounds[0],pt=(pointerId,clientX,clientY=180)=>({pointerId,clientX,clientY});
  view.onpointerdown(pt(1,50));view.onpointermove(pt(1,95));frame();
  assert(Math.abs(ctx.bounds[0]-start-45)<=1);
  const prev=width();view.onpointerdown(pt(2,185));view.onpointermove(pt(2,260));frame();assert(width()>prev);
  view.onpointerup(pt(2,260));view.onpointerup(pt(1,95));
  fit.onclick();frame();assert(width()===base);
  home.onclick();frame();assert.equal(base,width());
  motion.onclick();assert.equal(motion.title,'播放动画');
  nodes.mode.onclick();frame();
  assert.equal(nodes.mode.textContent,'斜视');
  assert.equal(nodes.audit.style.display,'flex');
  nodes.treeLayer.onclick();frame();
  assert.equal(nodes.treeLayer['aria-pressed'],'false');
  nodes.treeLayer.onclick();frame();
  assert.equal(nodes.treeLayer['aria-pressed'],'true');
  nodes.bounds.onclick();frame();assert.equal(nodes.key.style.display,'flex');
  nodes.bounds.onclick();frame();assert.equal(nodes.key.style.display,'none');
  nodes.query.value='12';nodes.find.onsubmit({preventDefault(){}});frame();
  assert(nodes.info.textContent.startsWith('H012'));assert.equal(nodes.caption.textContent,'南一楼');
  nodes.import.onclick();assert(nodes.downloadArea.href.includes('api.openstreetmap.org'));nodes.quit.onclick();
  const [l,t,ww,hh]=ctx.bounds;
  const click=pt(5,l+ww*1031/2944,t+hh*1481/1962);
  view.onpointerdown(click);view.onpointerup(click);frame();
  assert(nodes.info.textContent.startsWith('H012'));home.onclick();frame();
  nodes.sat.onclick();frame();
  assert(nodes.tiles.children.length>0&&nodes.tiles.children.length<90);
  for(const t of nodes.tiles.children){
    assert(t.src.startsWith('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'));
    assert(Number.parseFloat(t.style.width)>0);t.onload()
  }
  assert(nodes.status.textContent.includes('Esri'));
  nodes.mix.value=75;nodes.mix.oninput();assert.equal(nodes.tiles.style.opacity,.75);
  nodes.tiles.children[0].onerror();assert(nodes.status.textContent.includes('网络'));
  nodes.sat.onclick();frame();assert.equal(nodes.tiles.children.length,0);
  nodes.mode.onclick();frame();assert.equal(nodes.mode.textContent,'俯视');
  assert.equal(width(),base);
  nodes.road.onclick();frame();assert.equal(caption.textContent,'关山口');nodes.sculpt.onclick();frame();assert.equal(caption.textContent,'广场雕像');
  assert(scene.buildings.length>50);
  for(const [p,roadWidth] of scene.avenues)for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(x-u,y-v)),r=roadWidth/2;
    for(const [a,b,c,d] of scene.buildings)for(let j=0;j<=n;j++){
      const s=x+(u-x)*j/n,t=y+(v-y)*j/n;
      if(s>a-r&&s<a+c+r&&t>b-r&&t<b+d+r)throw Error('Road intersects building at '+[a,b]);
    }
  }
  console.log('Passed',w,h,scene.buildings.length,'building sections',scene.avenues.length,'roads');
}
for(const [w,h] of [[1440,900],[390,844],[844,390]]){
  for(const k in nodes)nodes[k]=element();
  run(w,h);
}
// Guard against losing the two avenues to the road mask or planting across
// the plaza. Tree counts refer to the artwork, not a campus inventory.
const paint=Function(code.split('function explore')[0]+';return paint')();
const a=paint(true),b=paint(false);
assert.deepEqual(a.forest,b.forest);
const cedar=a.forest.filter(t=>t.type==='cedar');
const planes=a.forest.filter(t=>t.type==='plane');
assert.equal(cedar.length,24);
for(const sign of [-1,1]){
  assert.equal(cedar.filter(t=>t.x*sign>0).length,12);
  const street=planes.filter(t=>t.x*sign>=70&&t.x*sign<146&&t.y> -141&&t.y<182);
  console.log(sign<0?'west':'east',street.length);
  assert(street.length>35);
}
assert(planes.every(t=>t.h>=13&&t.h<=20));
assert(a.forest.filter(t=>t.type==='camphor').length>=2);
assert(!a.forest.some(t=>Math.abs(t.x)<33&&t.y>35&&t.y<170));
assert(!a.buildings.some(([x,y,w,d])=>x< -129&&x+w> -260&&y< -156&&y+d> -208));
assert(!a.buildings.some(([x,y,w,d])=>x<72&&x+w> -72&&y< -234&&y+d> -274));
console.log('Tree layout, heights, forecourt and parking area checked.');

const {paintAtlas,readOSM,plan}=Function(code.split('function explore')[0]+';return {paintAtlas,readOSM,plan}')();
const atlas=paintAtlas(true,true);
assert.equal(atlas.units.length,plan.units.length+1);
assert(atlas.owner[1481*2944+1031]>0);
assert(atlas.alt[571*2944+1355]>70);
assert.equal(atlas.surface[20],0);
const corners=[[114.408,30.512],[114.40812,30.512],[114.40812,30.5121],[114.408,30.5121]];
const fixture={elements:[...corners.map(([lon,lat],id)=>({type:'node',id,lon,lat})),{type:'way',id:18,nodes:[0,1,2,3,0],tags:{building:'yes','building:levels':'5'}},{type:'way',id:19,nodes:[0,1],tags:{highway:'footway'}}]};
const osm=readOSM(JSON.stringify(fixture));
assert.equal(osm.n,1);assert.equal(osm.roads.length,1);
assert.equal(osm.units.at(-1).levels,5);
assert(checkImportedOwnership());
function checkImportedOwnership(){
 const p=paintAtlas(true,false,osm);
 return p.units[p.owner[1480*2944+1031]].id==='W18'&&p.units.length>700;
}
assert.throws(()=>readOSM('{}'));
console.log('Atlas, terrain and incremental OSM JSON checked',plan.units.length);

const road=Function(code.split('function explore')[0]+';return {roadIndex,roadProfile,nearGate,toGrid,signalPoints,eastbound,westbound,axisY,roadPaint,baseUnits}')();
assert.equal(road.baseUnits.filter(t=>t.way).length,570);
assert.equal(new Set(atlas.owner).size,atlas.units.length);
assert.equal(new Set(road.baseUnits.map(t=>t.id)).size,road.baseUnits.length);
assert.equal(plan.walls.length,6);
assert.deepEqual(plan.border.at(0),plan.border.at(-1));
assert.equal(road.roadProfile(676)[0]+road.roadProfile(676)[1],10);
assert.equal(road.roadProfile(1150)[0],road.roadIndex.get(231528669).lanes);
for(const id of [112158659,112941894,1023980856,1023980857,1023980858,1272960861]){
 for(const [a,b]of road.roadIndex.get(id).p){
  const [u,v]=road.toGrid(...road.nearGate(a,b));assert(Math.hypot(a-u,b-v)<.001);
 }
}
const strip=road.roadPaint(false);
for(let x=380;x<2690;x++){
 for(const p of [road.eastbound,road.westbound]){
  assert(strip.data[Math.round(road.axisY(x,p))*strip.B+x], 'Missing corridor at '+x)
 }
}
assert.equal(road.signalPoints.filter(([x])=>x>950&&x<1060).length,4);
assert.equal(strip.layers[1766*strip.B+1815],2);
console.log('Street coverage, wall boundaries, crossings, signal nodes, bridge and two-view registration passed.');
const {islandShapes,distanceToWay,slipWest,slipEast}=Function(code.split('function explore')[0]+';return {islandShapes,distanceToWay,slipWest,slipEast}')();
for(let i=0;i<4;i++){
 const poly=islandShapes[i],axis=road.roadIndex.get(i<2?1024726638:1030586125).p;
 for(let j=0;j<poly.length;j++)for(let k=0;k<=40;k++){
  const v=poly[j].map((x,n)=>x+(poly[(j+1)%poly.length][n]-x)*k/40);
  assert(distanceToWay(...v,i<2?slipWest:slipEast)>(i<2?2.58:1.29)+.25);
  assert(distanceToWay(...v,axis)>5.16+.25);
 }
}
console.log('Four Guanshankou islands clear of slip roads and the south arm.');
