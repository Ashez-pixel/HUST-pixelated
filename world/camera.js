// BEGIN CAMERA
const rendererSource=document.currentScript?.textContent.split('// BEGIN'+' CAMERA')[0];
function boot(){
 const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),model=worldData();
 const nav=[...$('nav').children],n=960,cache=new Map(),thumbs=new Map();
 let cx=0,cy=0,dir=0,lastDir=0,zoom=1,trees=true,labels=false,active='',raf=0,fitScale=0,box;
 const hash=location.hash.slice(1);
 const wuhanNight=()=>{const hour=(new Date().getUTCHours()+8)%24;return hour>=18||hour<6};
 let timed=!/-(night|day)$/.test(hash),night=timed?wuhanNight():hash.endsWith('-night');
 function lighting(next){
  if(night===next)return;
  night=next;cache.clear();thumbs.clear();request()
 }
 $('night').onclick=e=>{timed=!!e?.shiftKey;lighting(timed?wuhanNight():!night)};
 window.setInterval?.(()=>{if(timed)lighting(wuhanNight())},60000);
 const places={
  mech:[360,-466,846,456,'机械学院东西楼','东楼北侧新楼施工中 · 工地布置示意'],
  site:[403,-531,555,327,'机械学院新楼工地','按街区估绘 · 施工阶段待核'],
  oldphd:[585,-429,572,342,'老博士生公寓','两组庭院 · 楼层沿用原数据'],
  central:[528,-32,920,510,'中心操场','中操 · 跑道、看台与西侧球场'],
  parking:[-35,-328,573,322,'中央停车场','图书馆东侧 · 车位和车辆示意'],
  phd:[-803,-593,728,376,'新博士生公寓','西侧 A 栋 · 东侧 B 栋 · 按实拍试绘'],
  west:[-779,-439,868,473,'西区食堂与宿舍','校方图试绘 · 窗数待实拍'],
  track:[-710,-253,938,526,'西操场','沿西区路网布置 · 球场尺寸估绘'],
  labs:[-711,-31,843,464,'清洁能源与电气楼','校方图下缘不全 · 高度待核'],
  river:[1639,-337,430,253,'东区小河','水面比路面低约 '+model.river.drop+' 米 · 岸壁与桥栏估绘'],
  lib:[-220,-267,636,392,'图书馆','新老馆 · 体量据场地图，立面估绘'],
  south:[0,54,907,484,'南一楼','三拱门 · 广场 · 雕像'],
  gate:[0,248,665,365,'关山口','珞喻路 · 车道与信号设施估绘'],
  hill:[290,-1180,2610,1530,'喻家山','地形与林冠估绘']
 };
 const east=model.units.find(u=>u.id==='H007');
 places.east=[east.x,east.y,970,610,'东九教学楼','建筑轮廓 · 算法立面'];
 function request(){if(!raf)raf=requestAnimationFrame(draw)}
 function notice(title='',msg=''){
  chosen=null;
  $('title').textContent=title;$('notes').textContent=msg;$('readout').hidden=!title;
 }
 function activate(id){
  active=id;for(const el of nav)el.classList.toggle('active',id===el.id);
  $('results').hidden=true
 }
 function bounds(){
  const outline=plan.border.concat([[0,372],[-810,518],[1100,408],[2150,317]],plan.highways.filter(r=>r.name==='珞喻路').flatMap(r=>r.p.filter(([x])=>x>=370&&x<=2698).map(fromGrid)));
  const xy=outline.map(([x,y])=>project(x,y,0,dir)),xx=xy.map(p=>p[0]),yy=xy.map(p=>p[1]);
  box=[Math.min(...xx)-145,Math.min(...yy)-260,Math.max(...xx)+145,Math.max(...yy)+130];
  const w=innerWidth,h=innerHeight;
  fitScale=Math.min((w-32)/(box[2]-box[0]),Math.max(100,h-(w<=940?216:164))/(box[3]-box[1]))
 }
 function go(id){
  activate(id);const w=innerWidth,h=innerHeight;
  if(id==='all'){
   cx=(box[0]+box[2])/2;cy=(box[1]+box[3])/2;zoom=fitScale;notice()
  }else{
   const [x,y,a,b,name,sub]=places[id];
   [cx,cy]=project(x,y,id==='phd'?18:id==='hill'?70:id==='gate'||id==='river'?0:9,dir);
   zoom=Math.min(3,Math.max(.15,(w-24)/a),Math.max(.18,(h-(w<=940?200:134))/b));
   if(id==='hill')zoom=Math.max(zoom,fitScale);
   if(id==='lib'&&dir===4)zoom=Math.min(zoom*1.16,(h-132)/508);
   notice(name,sub)
  }
  request()
 }
 for(const btn of nav)btn.onclick=()=>go(btn.id);
 function zoomAt(f,x=innerWidth/2,y=innerHeight/2){
  const z=Math.max(fitScale*.78,Math.min(9,zoom*f));
  cx+=(x-innerWidth/2)*(1/zoom-1/z);cy+=(y-innerHeight/2)*(1/zoom-1/z);zoom=z;
  if(active==='all')activate('');request()
 }
 function orient(next){
  const old=dir,[x,y]=unproject(cx,cy+(old===4?0:20),old);
  dir=next;if(dir!==4)lastDir=dir;
  cache.clear();thumbs.clear();bounds();
  [cx,cy]=project(x,y,8,dir);
  if(active==='all')go('all');else request()
 }
 $('prev').onclick=()=>orient((lastDir+3)%4);
 $('next').onclick=()=>orient((lastDir+1)%4);
 $('plan').onclick=()=>orient(dir===4?lastDir:4);
 let inspecting=false,chosen=null;
 $('inspect').onclick=()=>{
  inspecting=!inspecting;chosen=null;
  if(inspecting&&!trees)$('trees').click();
  if(inspecting)notice('认树','放大后点树冠，查看编号和估绘尺寸');else notice();
  request()
 };
 $('trees').onclick=()=>{trees=!trees;if(!trees&&inspecting)$('inspect').click();cache.clear();thumbs.clear();request()};
 $('labels').onclick=()=>{labels=!labels;request()};
 $('plus').onclick=()=>zoomAt(1.4);$('minus').onclick=()=>zoomAt(1/1.4);
 const walk={
  H031:[3,'韵苑五栋','南面 · 弧形阳台与通高门洞'],
  H029:[3,'韵苑学生食堂','东南角 · 圆窗、菱形窗与球形雕塑'],
  W1228689191:[3,'计算机与人工智能大楼','双翼与连桥 · 部分朝向暂定'],
  H066:[2,'WISCO联合实验室','北面 · 裙房与上部退距暂估']
 };
 for(const u of model.units)if(u.graduate){
  const a=u.graduate.letter==='A';
  walk[u.id]=[a?3:0,u.name,(a?'转角阳台与玻璃门厅':'棕框凸窗与窗下百叶')+' · 暂绘 '+u.levels+' 层 · 窗数待核']
 }
 function select(u,fromSearch=false){
  if(u.west&&fromSearch&&dir!==(u.west.view??3))orient(u.west.view??3);
  if(walk[u.id]&&fromSearch&&dir!==walk[u.id][0])orient(walk[u.id][0]);
  if(u.id==='H004'||u.id==='W104635023')return go('lib');
  if(u.id==='H012')return go('south');
  activate('');
  [cx,cy]=project(u.x,u.y,u.z+u.height/2,dir);
  const span=u.r-u.l+u.b-u.t;
  zoom=Math.max(fitScale,Math.min(walk[u.id]?4:3,(innerWidth-32)/(2*span+64),
    Math.max(90,innerHeight-(innerWidth<=940?225:144))/(span+u.height*2.5+52)));
  if(u.west?.view!==undefined){
   notice(u.name,u.id+' · '+u.levels+' 层 · '+u.west.feature+' · 窗数待核');request();return
  }
  if(u.west?.wing){
   notice(u.name,u.id+' · '+u.west.feature+' · 窗数待核');request();return
  }
  if(u.west){
   notice(u.name,u.id+' · '+u.west.feature+' · '+u.levels+' 层'+(u.west.partial?'暂估':'参考图估绘')+' · 窗数待拍');request();return
  }
  if(walk[u.id]){notice(walk[u.id][1],u.id+' · '+walk[u.id][2]);request();return}
  notice(u.name||u.id,(u.name?u.id+' · ':'')+(u.way?'OSM 轮廓':'补绘轮廓')+' · '+(u.floors?'标注 '+u.floors+' 层':'层高估绘'));request()
 }
 function find(open){
  const s=$('query').value.trim().toUpperCase(),list=$('results');
  const term=s.replace(/\s/g,'').replace(/西([12346])舍/g,(_,d)=>'西'+'零一二三四五六'[d]+'舍').replace('韵苑5栋','韵苑五栋').replace('韵苑食堂','韵苑学生食堂')
   .replace(/^新?博(?:士生?)?(?:公寓)?([AB])(?:栋|座|楼)?$/,'新博士生公寓$1栋');
  const area=({中操:'central',中心操场:'central',中央停车场:'parking',停车场:'parking',老博:'oldphd',老博士生公寓:'oldphd',机械学院:'mech',机械学院东西楼:'mech',工地:'site',机械学院新楼:'site'})[term];
  const visit=()=>{orient(3);go(area);$('query').blur();list.hidden=true};
  if(!open&&typeof area==='string')return visit();
  const found=model.units.filter(u=>u.alias?.includes(term)||u.name.toUpperCase().replace(/\s/g,'').includes(term)||u.west?.alias?.includes(term)||u.id.includes(term)).sort((a,b)=>Number(b.name===s||b.id===s)-Number(a.name===s||a.id===s));
  if(!open&&s&&found.length){select(found[0],true);$('query').blur();return}
  list.replaceChildren();list.hidden=!s;
  if(typeof area==='string'){
   const b=document.createElement('button');b.textContent=places[area][4];b.onclick=visit;list.append(b)
  }
  for(const u of found.slice(0,24)){
   const b=document.createElement('button');b.textContent=(u.name||'未命名建筑')+' · '+u.id;
   b.onclick=()=>{select(u,true);$('query').value=''};list.append(b)
  }
  if(!found.length&&typeof area!=='string'){const a=document.createElement('span');a.textContent='未找到这栋楼，试试楼号';list.append(a)}
 }
 $('query').oninput=()=>find(true);
 $('find').onsubmit=e=>{e.preventDefault();find(false)};
 function pick(px,py){
  const a=cx+(px-innerWidth/2)/zoom,b=cy+(py-innerHeight/2)/zoom;
  if(inspecting){
   let closest=Infinity,tree=null;
   for(const t of model.forest){
    const [u,v]=project(t.x,t.y,t.z+t.h*.65,dir),d=Math.hypot(a-u,b-v);
    if(d<closest&&d<Math.max(6/zoom,t.r*3)){closest=d;tree=t}
   }
   if(!tree)notice('认树','请点树冠中心');
   else{
    notice(tree.id,tree.label+' · 估绘高 '+tree.h.toFixed(1)+' m · 冠幅 '+(tree.r*2).toFixed(1)+' m');
    chosen=tree
   }
   request();return
  }
  const over=(z)=>unproject(a,b+(dir===4?0:z*2.5),dir);
  const at=over(12);
  if(at[0]>-288&&at[0]<-164&&at[1]>-350&&at[1]<-214)return go('lib');
  for(const unit of model.units)if(unit.parts){
   for(const part of unit.parts){
    for(const f of [1,.75,.5,.25,0]){
     const [x,y]=over(unit.z+part.base+(part.top-part.base)*f);
     if(pointIn(x,y,part.ring))return select(unit)
    }
   }
  }
  const u=model.units.filter(u=>[1,.5,0].some(f=>{
   const [x,y]=over(u.z+u.height*f);
   return x>=u.l&&x<=u.r&&y>=u.t&&y<=u.b&&pointIn(x,y,u.rings[0])&&!u.rings.slice(1).some(p=>pointIn(x,y,p))
  })).sort((a,b)=>b.height-a.height)[0];
  if(u)return select(u);
  const [x,y]=over(0);
  if(pointIn(x,y,plan.grounds.lot.ring))return go('parking');
  if(pointIn(x,y,plan.grounds.centre.ring))return go('central');
  const site=plan.construction;
  if(site&&x>site[0]&&x<site[2]&&y>site[1]&&y<site[3])return go('site');
  notice()
 }
 const pointers=new Map();
 let drift=0;
 const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};
 canvas.onpointerdown=e=>{
  $('query').blur();$('results').hidden=true;canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);drift=pointers.size>1?100:0
 };
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const d=pointers.size===2?gap():0,dx=e.clientX-p[0],dy=e.clientY-p[1];
  pointers.set(e.pointerId,[e.clientX,e.clientY]);drift+=Math.hypot(dx,dy);
  if(d){
   const [a,b]=pointers.values();zoomAt(gap()/d,(a[0]+b[0])/2,(a[1]+b[1])/2)
  }
  cx-=dx/(zoom*pointers.size);cy-=dy/(zoom*pointers.size);
  if(drift>6){activate('');notice()}request()
 };
 canvas.onpointerup=e=>{
  if(pointers.has(e.pointerId)&&drift<6&&pointers.size===1)pick(e.clientX,e.clientY);
  pointers.delete(e.pointerId)
 };
 canvas.onpointercancel=e=>pointers.delete(e.pointerId);
 canvas.onwheel=e=>{e.preventDefault();zoomAt(Math.exp(-Math.max(-220,Math.min(220,e.deltaY*(e.deltaMode?16:1)))*.0025),e.clientX,e.clientY)};
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){$('results').hidden=true;$('query').blur();notice();return}
  if(document.activeElement===$('query')||e.ctrlKey||e.metaKey||e.altKey)return;
  const id={f:'all',l:'labels',t:'trees',b:'night',r:'next',n:'plan',h:'lib','+':'plus','=':'plus','-':'minus'}[e.key.toLowerCase()];
  if(id)$(id).click();
  if(e.key.startsWith('Arrow')){
   e.preventDefault();const n=82/zoom;
   cx+=e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0;cy+=e.key==='ArrowDown'?n:e.key==='ArrowUp'?-n:0;
   activate('');notice();request()
  }
 });
 // One in-flight tile. After every reply choose the closest missing tile
 // for the *current* camera; a fast drag cannot queue stale frames.
 let worker=null,inFlight=false;
 if(typeof Worker==='function'&&rendererSource){
  const source=rendererSource+`
   const scene=worldData();
   self.onmessage=({data:msg})=>{
    const {i,j,n,dir,trees,night}=msg;
    const buffer=render(scene,dir,trees,i*n,j*n,n,n,night).pixels.buffer;
    self.postMessage({...msg,buffer},[buffer])
   };
  `;
  let url;
  try{
   url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   worker=new Worker(url);
   worker.onerror=e=>{
    e.preventDefault();worker.terminate();worker=null;inFlight=false;request()
   };
   worker.onmessage=({data})=>{
    inFlight=false;
    if(data.dir===dir&&data.trees===trees&&data.night===night)storeTile(data.buffer,data.key,data.low);
    request()
   }
  }catch{worker=null}
  finally{if(url)URL.revokeObjectURL(url)}
 }
 function storeTile(buffer,key,low){
  const img=document.createElement('canvas');img.width=img.height=n;
  img.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buffer),n,n),0,0);
  if(!thumbs.has(key)){
   const thumb=document.createElement('canvas');thumb.width=thumb.height=n/4;
   const c=thumb.getContext('2d');c.imageSmoothingQuality='medium';c.drawImage(img,0,0,n/4,n/4);
   thumbs.set(key,thumb)
  }
  if(!low){
   cache.set(key,img);
   while(cache.size>28)cache.delete(cache.keys().next().value)
  }
  return low?thumbs.get(key):img
 }
 function draw(){
  raf=0;const w=canvas.width,h=canvas.height;
  cx=Math.min(box[2],Math.max(box[0],cx));cy=Math.min(box[3],Math.max(box[1],cy));
  const l=cx-w/2/zoom,t=cy-h/2/zoom;
  const px=a=>Math.round((a-l)*zoom),py=a=>Math.round((a-t)*zoom);
  const queue=[];
  for(let j=Math.floor(Math.max(t,box[1])/n);j*n<Math.min(t+h/zoom,box[3]);j++)
   for(let i=Math.floor(Math.max(l,box[0])/n);i*n<Math.min(l+w/zoom,box[2]);i++){
    const key=i+','+j;
    queue.push({i,j,key,d:Math.hypot(i+.5-cx/n,j+.5-cy/n)})
   }
  const low=zoom<=.31||queue.length>28;
  queue.sort((a,b)=>a.d-b.d);
  const start=performance.now();let pending=false;
  canvas.style.backgroundColor=night?'#111e32':'';
  ctx.clearRect(0,0,w,h);
  ctx.imageSmoothingEnabled=zoom<.8;
  for(const {i,j,key} of queue){
   let img=low?thumbs.get(key):cache.get(key);
   if(!low&&img){cache.delete(key);cache.set(key,img)}
   if(!img){
    if(worker){
     pending=true;
     if(!inFlight){inFlight=true;worker.postMessage({i,j,n,dir,trees,night,key,low})}
     img=thumbs.get(key)
    }else if(performance.now()-start>16){pending=true;img=thumbs.get(key)}
    else img=storeTile(render(model,dir,trees,i*n,j*n,n,n,night).pixels.buffer,key,low)
   }
   if(img)ctx.drawImage(img,px(i*n),py(j*n),px(i*n+n)-px(i*n),py(j*n+n)-py(j*n))
  }
  if(pending&&!worker)request();
  $('loading').hidden=thumbs.size>0;
  canvas.dataset.ready=String(!pending);
  $('scale').textContent=Math.round(zoom*100)+'%';
  $('face').textContent=['西南视角','西北视角','东北视角','东南视角','北向俯视'][dir];
  $('needle').style.transform='rotate('+[-63.43,-116.57,116.57,63.43,0][dir]+'deg)';
  for(const [id,value] of [['night',night],['trees',trees],['inspect',inspecting],['labels',labels],['plan',dir===4]]){
   $(id).classList.toggle('active',value);$(id).setAttribute('aria-pressed',value)
  }
  if(chosen){
   const [u,v]=project(chosen.x,chosen.y,chosen.z+chosen.h*.65,dir);
   ctx.fillStyle='#193b2d';ctx.fillRect(px(u)-5,py(v)-5,11,11);
   ctx.fillStyle='#ffdb6b';ctx.fillRect(px(u)-3,py(v)-3,7,7)
  }
  if(labels){
   ctx.font='bold 13px sans-serif';ctx.textAlign='center';
   const boxes=[];
   const points=Object.values(places).map(([x,y,,,name])=>[x,y,name,name==='喻家山'?135:32]);
   if(zoom>.26)for(const u of model.units)if(u.name&&!['H004','H012','H007','W104635023'].includes(u.id))points.push([u.x,u.y,u.name,u.height+u.z]);
   for(const [x,y,name,z] of points){
    const [a,b]=project(x,y,z,dir),u=px(a),v=py(b)-10,s=ctx.measureText(name).width/2+9;
    if(u<s||u>w-s||v<22||v>h||boxes.some(([a,b,r])=>Math.abs(u-a)<r+s+6&&Math.abs(v-b)<30))continue;
    boxes.push([u,v,s]);ctx.fillStyle='#163c37e6';ctx.fillRect(u-s,v-17,2*s,24);ctx.fillStyle='#fff4d7';ctx.fillText(name,u,v)
   }
  }
 }
 function resize(){
  canvas.width=innerWidth;canvas.height=innerHeight;bounds();
  if(active==='all')go('all');else request()
 }
 window.addEventListener('resize',resize);
 const stop=$('walk');
 stop.onchange=()=>{
  if(places[stop.value]){const place=stop.value;stop.value='';orient(3);go(place);return}
  const unit=model.units.find(u=>u.id===stop.value);stop.value='';
  if(unit)select(unit,true)
 };
 resize();
 const target=hash.replace(/-(night|day)$/,'');
 const start=model.units.find(u=>u.id===target&&(walk[u.id]||u.west||u.roof));
 if(['phd','west','track','labs','river','mech','oldphd','central','parking','site'].includes(target))orient(3);
 if(start)select(start,true);else go(places[target]?target:target==='all'?'all':'lib')
}
requestAnimationFrame(boot);
