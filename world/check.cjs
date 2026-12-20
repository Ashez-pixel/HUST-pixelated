const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
const [code,ui]=html.split('<script>')[1].split('</script>')[0].split('// BEGIN CAMERA');
const {plan,worldData,project,unproject,render,applySurvey,variant,LIBRARY_BLOCKS}=Function(code+';return {plan,worldData,project,unproject,render,applySurvey,variant,LIBRARY_BLOCKS}')();
const m=worldData(),raw=JSON.parse(fs.readFileSync('atlas/survey.json'));
assert.equal(plan.routes.length,raw.roads.length);
assert.equal(m.units.length,740);
assert.equal(m.units.filter(u=>u.way).length,570);
assert.equal(new Set(m.units.map(u=>u.id)).size,740);
assert.equal(m.units.find(u=>u.id==='H004').way,1023153414);
assert.equal(m.units.find(u=>u.id==='W104635023').way,104635023);
assert.deepEqual([...new Set(LIBRARY_BLOCKS.map(b=>b[4]))].sort(),[1,3,4,5]);
let nodes=new Map(),moved=new Set();
for(const [i,[w,line]] of plan.routes.entries()){
 const p=raw.roads[i];
 assert.equal(w,p[0]);
 let j=0;
 for(let k=1;k<p.length;k+=2){
  const key=p[k]+','+p[k+1];
  if(nodes.has(key))assert(line.some(pt=>pt.join(',')===nodes.get(key)));
  if(k===1||k===p.length-2){
   const dst=(k===1?line[0]:line.at(-1)).join(',');
   if(nodes.has(key))assert.equal(nodes.get(key),dst);
   nodes.set(key,dst);moved.add(dst)
  }
 }
 assert.equal(line.length,(p.length-1)/2);
 for(let k=0;k<line.length;k++){
  const x=(p[1+2*k]-1031)/.795,y=(p[2+2*k]-1481)/.795;
  const a=x*Math.cos(.101)+y*Math.sin(.101),b=y*Math.cos(.101)-x*Math.sin(.101);
  assert(Math.hypot(a-line[k][0],b-line[k][1])<.00072);
 }
}
assert.equal(nodes.size,moved.size);
assert.equal(new Set(m.forest.map(t=>t.id)).size,m.forest.length);
assert(m.units.every(u=>'ESWN'.split('').every(f=>u.design.faces[f][0]>0)));
assert.equal(new Set(m.forest.map(t=>variant(t).index)).size,8);
const testTrees=applySurvey([{x:7,y:8,h:16,r:7,type:'plane'},{x:-5,y:1,h:14,r:6,type:'broad'}],{T70_80:{form:4,h:21}},[0],()=>0);
assert.equal(testTrees[0].label,'雪松');assert.equal(testTrees[0].h,21);
assert.equal(testTrees[1].h,14);
console.log('Trees',m.forest.length,Array.from({length:8},(_,i)=>m.forest.filter(t=>variant(t).index===i).length));
const views=new Set();
for(let d=0;d<5;d++){
 const [x,y]=project(-220,-267,0,d);
 assert.deepEqual(unproject(x,y,d),[-220,-267]);
 const a=render(m,d,true,x-298,y-212,596,424);
 const b=render(m,d,true,x-100,y-86,200,172);
 let mismatches=0;
 for(let j=0;j<172;j++)for(let i=0;i<200;i++)
 if(a.pixels[(j+126)*596+i+198]!==b.pixels[j*200+i])mismatches++;
 console.log('view',d,'mismatches',mismatches);
 assert.equal(mismatches,0);
 views.add(require('node:crypto').createHash('sha256').update(a.pixels).digest('hex'))
}
assert.equal(views.size,5);
const building=id=>m.units.find(u=>u.id===id);
assert(!building('H712')&&!html.includes('H712'));
assert.equal(building('H009').rings.length,2);
assert.equal(building('H009').roof,'coral');
assert.equal(building('H026').roof,'coral');
assert(building('H026').x<building('H009').x&&plan.construction[3]<building('H009').t);
assert.deepEqual(['H277','H249','W103797833','H246'].map(id=>building(id).levels),[11,3,5,4]);
assert.equal(plan.grounds.basketball.length,19);
assert.equal(plan.grounds.volleyball.length,6);
assert(!m.units.some(u=>u.x>322&&u.x<485&&u.y> -573&&u.y< -489));
assert(!m.forest.some(t=>t.x>536&&t.x<611&&t.y> -82&&t.y<29));
assert.equal(building('H031').levels,6);
assert.equal(building('H066').name,'WISCO联合实验室');
assert.equal(building('H066').design.front,'N');
const lab=building('H066').parts;
assert(lab.find(p=>p.role==='lower').ring[0][0]<lab.find(p=>p.role==='fins').ring[0][0]);
assert(building('W1228689191').parts.some(v=>v.role==='bridge'&&v.base>0));
for(const id of ['H029','H031','H066','W1228689191']){
 const g=building(id);
 for(let d=0;d<=4;d++){
  const [u,v]=project(g.x,g.y,9,d).map(Math.round);
  const a=render(m,d,true,u-250,v-140,500,280),b=render(m,d,true,u-117,v-83,234,166);
  let diff=0;
  for(let j=0;j<166;j++)for(let i=0;i<234;i++)diff+=Number(a.pixels[(j+57)*500+i+133]!==b.pixels[j*234+i]);
  assert.equal(diff,0,id+' '+d+' tile mismatch '+diff)
 }
}
assert.deepEqual(building('H031').openings.south.map(s=>s.repeats),[[2,2,2],[2,2,1],[1,2,2],[2,2,2,2]]);
const fins=building('H066').openings.north.fins;
assert.equal(fins[2].match(/WW/g).length,6);
assert.notEqual(fins[1],fins[2]);
assert.equal(building('H029').openings.cornerWindows,3);
assert.equal(m.river.way,944515200);
assert.equal(m.river.drop,3.5);
assert.equal(m.river.bridges.length,6);
for(const {x,y,start,end,dx,dy} of m.river.bridges){
 const t=(start+end)/2,k=m.ix(x+t*dx,y+t*dy);
 assert(m.river.deck.has(k)&&m.land[k]>=6&&m.land[k]<=8&&m.alt[k]===0);
}
for(let d=0;d<5;d++)for(const [x,y,z,night] of [[1639,-337,0,false],[1707,-694,6,true]]){
 const [u,v]=project(x,y,z,d).map(Math.round);
 const a=render(m,d,true,u-220,v-130,440,260,night);
 const b=render(m,d,true,u-135,v-92,270,184,night);
 for(let j=0;j<184;j++)for(let i=0;i<270;i++)
  assert.equal(a.pixels[(j+38)*440+i+85],b.pixels[j*270+i],'seam '+d+' '+x+' '+i+','+j);
 if(!night){
  assert(a.depth.includes(-350));
  assert(!a.depth.some(h=>h< -350));
  assert.equal(a.depth.some(h=>h<0&&h> -350),d!==4);
 }else if(d===3){
  const day=render(m,d,true,u-220,v-130,440,260,false);
  for(const color of [0xffadff37,0xfffbfff3,0xff572f17]){
   assert(a.pixels.includes(color),'missing sign color '+color);
   assert(!day.pixels.includes(color))
  }
 }
}
console.log('Verified balcony divisions, louvers, lighted shop, river, bridge decks and crops.');
const westDorm=building('H008'),eastDorm=building('W1487063537');
assert(westDorm.x<eastDorm.x);
assert.deepEqual([westDorm.name,eastDorm.name],['新博士生公寓A栋','新博士生公寓B栋']);
for(const u of [westDorm,eastDorm]){
 assert.equal(u.levels,13);
 assert.equal(u.parts[0].ring,u.rings[0]);
 assert.equal(u.graduate.bays.length,u.rings[0].length);
 assert.equal(u.parts[0].levels,u.levels);
 // The photo-facing edges must remain visible from the supplied directions.
 const ring=u.rings[0];
 const from=(i,x,y)=>{const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];return (b-d)*x+(c-a)*y>0};
 if(u===westDorm){
  assert(from(u.graduate.balconyEdge,1,1)&&from(u.graduate.lobbyEdge,1,1));
 }else assert(from(u.graduate.bayEdge,-1,1))
}
for(const id of ['H130','W105246712','H143']){
 const g=building(id),[main,...wings]=g.parts;
 assert.equal(g.levels,3);assert.equal(wings.length,2);
 for(const [p,q,r] of main.gables){
  assert.equal(p[2],q[2]);assert(r[2]>p[2]+2);
  for(const k of [0,1])assert(Math.abs((p[k]+q[k])/2-r[k])<.001)
 }
 const [a,b]=main.ridge;
 assert(b[0]-a[0]>45&&Math.abs(a[1]-b[1])<(b[0]-a[0])*.32);
 assert.equal(g.height,a[2]);assert(g.height>main.top);
 for(const wing of wings){
  assert.equal(wing.role,'washroom');assert.equal(wing.levels,3);
  assert.equal(wing.panels.length,3);
  assert(wing.ring[2][1]<wing.ring[1][1]);
  for(const [p,q,r,s] of wing.panels){
   assert(p[2]>s[2]&&q[2]>r[2]&&s[1]>p[1]);
   assert(Math.abs((s[0]-p[0])*Math.cos(.101)-(s[1]-p[1])*Math.sin(.101))<1e-6);
  }
 }
}
assert.equal(building('H123').levels,4);
assert.equal(building('H123').west.kind,'flatDorm');
assert.equal(building('H123').west.bays[5],1);
const westUnits=m.units.filter(u=>u.west);
assert.equal(westUnits.length,23);
assert.equal(building('H025').name,'西一学生食堂');
assert.equal(building('H064').west.partial,true);
for(const u of westUnits){
 if(u.id==='W103495739'){
  const [w,c,e]=u.parts;
  assert.deepEqual(u.parts.map(p=>p.levels),[3,4,3]);
  assert.equal(w.top,e.top);assert(w.top<c.top);
  assert.deepEqual([w.ring[0],w.ring[1],e.ring[2],e.ring[3]],u.rings[0]);
  for(const [left,right] of [[w,c],[c,e]]){
   assert.deepEqual(left.ring[2],right.ring[1]);assert.deepEqual(left.ring[3],right.ring[0])
  }
  assert.deepEqual(u.openings.south.map(s=>s.rows.length),[3,4,3]);
  assert.equal(u.openings.south[2].rows[2].length,7);
  assert.equal(u.openings.south[1].rows[1].at(-1),'v');
  const [left,middle,right]=u.openings.south.map(s=>s.rows);
  const reverse=s=>[...s].reverse().join('');
  assert.deepEqual(left,right.map(reverse));
  assert.deepEqual(middle,middle.map(reverse));
  assert(middle.every(row=>row.length===13&&row[6]==='w'));
 }else{
  assert(u.parts.length&&u.parts[0].ring===u.rings[0]);
  assert.equal(u.parts[0].levels,u.west.n)
 }
 assert.equal(u.levels,u.west.n);
 assert(u.parts.every(p=>p.top>p.base&&p.ring.length>2));
}
for(const d of [0,1,2,3,4])for(const night of [true,false]){
 for(const [x,y] of [[410,-429],[399,-531],[585,-429],[573,-26],[492,-62],[-35,-328],[-696,-496],[-760,-503],[-747,-374],[-859,-574],[-750,-613],[-779,-439],[-710,-253],[-713,-33]]){
  const [u,v]=project(x,y,12,d).map(Math.round);
  const a=render(m,d,true,u-255,v-136,510,272,night);
  const b=render(m,d,true,u-124,v-89,248,178,night);
  for(let j=0;j<178;j++)for(let i=0;i<248;i++)
   if(b.pixels[j*248+i]!==a.pixels[(j+47)*510+i+131])
    assert.fail('Tile crop mismatch '+[x,d,night,i,j]);
 }
}
console.log('West campus: 23 profiles, same source footprints, 5 projections, day and night passed.');
// Headless camera regression, including four directions, pointer anchoring and fit.
const frames=[],ctx={putImageData(){},drawImage(){},clearRect(){},fillRect(){},fillText(){},measureText(){return {width:48}}};
const el=id=>({id,dataset:{},style:{},children:[],value:'',setAttribute(){},blur(){},setPointerCapture(){},replaceChildren(){},append(){},click(){this.onclick()},classList:{toggle(k,v){this[k]=v}},getContext(){return ctx}});
const dom=Object.fromEntries(Array.from(html.matchAll(/ id="(\w+)"/g),m=>[m[1],el(m[1])]));
dom.nav.children=['all','lib','south','gate','hill','east'].map(id=>dom[id]);
const doc={getElementById:id=>dom[id],createElement:el},window={addEventListener(k,f){this[k]=f}};
Function('worldData','plan','project','unproject','pointIn','fromGrid','render','document','window','innerWidth','innerHeight','requestAnimationFrame','ImageData','location',ui)(
 ()=>m,plan,project,unproject,()=>false,p=>p,()=>({pixels:new Uint32Array(1)}),doc,window,1440,900,fn=>frames.push(fn),class{},{hash:''});
function flush(){let i=0;while(frames.length){assert(++i<200);frames.shift()()}}
flush();assert.equal(dom.title.textContent,'图书馆');
const initial=dom.night.classList.active;
window.keydown({key:'b'});flush();assert.equal(dom.night.classList.active,!initial);
dom.night.onclick({shiftKey:true});flush();assert.equal(dom.night.classList.active,initial);
dom.inspect.click();flush();
assert.equal(dom.title.textContent,'认树');
dom.map.onpointerdown({pointerId:1,clientX:720,clientY:450});
dom.map.onpointerup({pointerId:1,clientX:720,clientY:450});flush();
dom.trees.click();flush();assert.equal(dom.inspect.classList.active,false);
dom.trees.click();flush();
dom.next.click();flush();assert.equal(dom.face.textContent,'西北视角');
dom.plan.click();flush();assert.equal(dom.face.textContent,'北向俯视');
dom.all.click();flush();const scale=parseInt(dom.scale.textContent);
dom.map.onwheel({deltaY:-160,clientX:360,clientY:300,preventDefault(){}});flush();assert(parseInt(dom.scale.textContent)>scale);
dom.query.value='H012';dom.find.onsubmit({preventDefault(){}});flush();
assert.equal(dom.title.textContent,'南一楼');
for(const [query,name,face] of [['中操','中心操场','东南视角'],['中央停车场','中央停车场','东南视角'],['老博','老博士生公寓','东南视角'],['机械学院','机械学院东西楼','东南视角'],['工地','机械学院新楼工地','东南视角'],['西1舍','西一舍','东北视角'],['西二舍','西二舍','西南视角'],['西3舍','西三舍','东南视角'],['西四舍','西四舍','东南视角'],['西6舍','西六舍','东南视角'],['新博a','新博士生公寓A栋','东南视角'],['新博士生公寓 B 栋','新博士生公寓B栋','西南视角'],['WISCO','WISCO联合实验室','东北视角'],['韵苑5栋','韵苑五栋','东南视角'],['韵苑食堂','韵苑学生食堂','东南视角']]){
 dom.query.value=query;dom.find.onsubmit({preventDefault(){}});flush();
 assert.equal(dom.title.textContent,name);assert.equal(dom.face.textContent,face)
}
dom.walk.value='W1228689191';dom.walk.onchange();flush();
assert.equal(dom.title.textContent,'计算机与人工智能大楼');
for(const [target,title] of [['H130','西一舍'],['W105246712','西二舍'],['H143','西三舍'],['H123','西四舍'],['W103495739','西六舍'],['phd','新博士生公寓'],['west','西区食堂与宿舍'],['track','西操场'],['labs','清洁能源与电气楼']]){
 dom.walk.value=target;dom.walk.onchange();flush();assert.equal(dom.title.textContent,title)
}
for(const [query,id] of [['西六学生宿舍','W103495739'],['西一食堂','H025'],['西一学生宿舍','H130'],['电气大楼','H085']]){
 dom.query.value=query;dom.find.onsubmit({preventDefault(){}});flush();assert(dom.notes.textContent.startsWith(id))
}
for(const btn of dom.nav.children){btn.click();flush()}
console.log('Passed geometry, tile continuity, camera, search, 5 projections.');
