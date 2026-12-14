const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
const [code,ui]=html.split('<script>')[1].split('</script>')[0].split('// BEGIN CAMERA');
const {plan,worldData,project,unproject,render,applySurvey,variant,LIBRARY_BLOCKS}=Function(code+';return {plan,worldData,project,unproject,render,applySurvey,variant,LIBRARY_BLOCKS}')();
const m=worldData(),raw=JSON.parse(fs.readFileSync('atlas/survey.json'));
assert.equal(plan.routes.length,raw.roads.length);
assert.equal(m.units.length,753);
assert.equal(m.units.filter(u=>u.way).length,570);
assert.equal(new Set(m.units.map(u=>u.id)).size,753);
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
 for(let k=1;k<line.length;k++)assert(line[k][0]===line[k-1][0]||line[k][1]===line[k-1][1])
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
for(const btn of dom.nav.children){btn.click();flush()}
console.log('Passed geometry, tile continuity, camera, search, 5 projections.');
