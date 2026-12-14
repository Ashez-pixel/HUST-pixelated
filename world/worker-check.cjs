// Exercise the actual inline worker and its transferable buffers in Node.
const {Worker:Thread}=require('node:worker_threads');
const assert=require('node:assert/strict');
const html=require('fs').readFileSync('dist/index.html','utf8');
const source=html.split('<script>')[1].split('</script>')[0];
const [core]=source.split('// BEGIN CAMERA');
const {render,worldData,project}=Function(core+';return {render,worldData,project}')();
const model=worldData(),frames=[],tasks=[],listeners={},seen=[];
const ctx={putImageData(){},drawImage(){},clearRect(){},fillRect(){}};
function el(id){
 return {id,style:{},dataset:{},classList:{toggle(){}},getContext:()=>ctx,
  children:[],setAttribute(){},click(){this.onclick()},blur(){}}
}
const dom=Object.fromEntries(Array.from(html.matchAll(/ id="(\w+)"/g),m=>[m[1],el(m[1])]));
dom.nav.children=['all','lib','south','gate','hill','east'].map(id=>dom[id]);
const document={currentScript:{textContent:source},getElementById:id=>dom[id],createElement:el};
let thread;
class Worker{
 constructor(src){
  thread=new Thread('const {parentPort}=require("node:worker_threads");const self={postMessage:(msg,t)=>parentPort.postMessage(msg,t)};\n'+src+'\nparentPort.on("message",data=>self.onmessage({data}));',{eval:true});
  thread.on('message',data=>{
   if(!seen.length){
    const {dir,trees,i,j,n,night,buffer}=data;
    const a=render(model,dir,trees,i*n,j*n,n,n,night);
    assert(Buffer.from(a.pixels.buffer).equals(Buffer.from(buffer)))
   }
   seen.push(data.key);this.onmessage({data});tasks.shift()?.()
  })
 }
 postMessage(msg){thread.postMessage(msg)}
}
const launch=Function('Worker','Blob','URL','document','window','innerWidth','innerHeight','requestAnimationFrame','ImageData','location',source);
launch(Worker,class{constructor(p){this.source=p[0]}},{createObjectURL:b=>b.source,revokeObjectURL(){}},document,
 {addEventListener:(k,f)=>listeners[k]=f},390,844,fn=>frames.push(fn),class{},{hash:'#H066'});
function flush(){while(frames.length)frames.shift()()}
async function settle(){
 flush();
 while(dom.map.dataset.ready!=='true'){
  assert(seen.length<45);await new Promise(resolve=>tasks.push(resolve));flush()
 }
}
(async()=>{
 flush();assert.equal(dom.title.textContent,'WISCO联合实验室');
 dom.night.click();dom.next.click();dom.trees.click();flush();await settle();
 dom.trees.click();dom.walk.value='river';dom.walk.onchange();await settle();
 assert.equal(dom.title.textContent,'东区小河');
 dom.walk.value='H031';dom.walk.onchange();await settle();
 assert.equal(dom.title.textContent,'韵苑五栋');
 const count=seen.length;
 dom.map.onwheel({deltaY:-150,clientX:195,clientY:422,preventDefault(){}});await settle();
 assert.equal(count,seen.length);console.log('Worker transfer, stale view rejection, campus walk and cached zoom passed.',count)
})().finally(()=>thread?.terminate());
