const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {createRoom,createServer,valid}=require('./server.cjs');
const src=fs.readFileSync(__dirname+'/window-lab.html','utf8').split('<script>')[1].split('</script>')[0];
const room=createRoom(),userA='a'.repeat(48),userB='b'.repeat(48),userC='c'.repeat(48);
const action=(session,a,id='lab1-S-4-8',color='#fffaaa')=>({session,action:a,id,color});
assert.equal(room(action(userA,'show','lab1-S-1-5'),0)[0],400);
assert.equal(room(action(userA,'show','lab1-W-4-7'),0)[0],400);
assert.equal(room(action(userA,'show',undefined,'pink'),0)[0],400);
assert.equal(room(action('','hide'),0)[0],400);
room(action(userA,'show'),0);
room(action(userB,'show',undefined,'#ffffff'),100);
let result=room(action(userC,'read'),101)[1];
assert.equal(result.mine,null);assert(!JSON.stringify(result).includes(userA));
assert.deepEqual(result.lights,{'lab1-S-4-8':'#ffffff'});
room(action(userC,'hide'),110);
assert.equal(room(action(userB,'hide'),120)[1].lights['lab1-S-4-8'],'#fffaaa');
assert.deepEqual(room(action(userA,'read'),600000)[1].lights,{});
const app=createServer();
function request(url,body,origin='http://localhost:8048'){
 const req={method:body?'POST':'GET',url,headers:{host:'localhost:8048',origin,'content-type':'application/json'},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}};
 return new Promise((resolve,reject)=>{let code;app.listeners('request')[0](req,{writeHead(n){code=n},end(data){resolve([code,data])}}).catch(reject)});
}
const real=!!process.env.PREVIEW_DIR,blank={fillRect(){},drawImage(){},fillText(){},save(){},restore(){},createLinearGradient(){return {addColorStop(){}}}};
const canvas=()=>real?require('@napi-rs/canvas').createCanvas(480,310):{getContext:()=>blank,toDataURL:()=>''};
let card=null;
function page(connected=false){
 const nodes={},prefs=new Map(),timers=[];
 const el=()=>({style:{},dataset:{},selectedIndex:0,children:[],add(){},click(){},setAttribute(){},querySelectorAll(){return this.children},insertBefore(e){this.children.push(e)}});
 nodes.art=canvas();nodes.art.getBoundingClientRect=()=>({left:0,top:0,width:480,height:310});
 nodes.season=el();nodes.season.selectedIndex=2;
 const context=vm.createContext({document:{getElementById:id=>nodes[id]??=el(),createElement:type=>type==='canvas'?(card=canvas()):el()},localStorage:{setItem:(k,v)=>prefs.set(k,v),getItem:k=>prefs.get(k),removeItem:k=>prefs.delete(k)},location:{protocol:connected?'http:':'file:'},AbortSignal,crypto:require('node:crypto').webcrypto,
 sessionStorage:{getItem(){return null},setItem(){}},confirm:()=>true,fetch:async (url,opts)=>{
   const [code,data]=await request(url,JSON.parse(opts.body));
   return {ok:code===200,json:async()=>JSON.parse(data)};
 },setInterval:f=>timers.push(f),Option:class{},matchMedia:()=>({matches:true})});
 vm.runInContext(src,context);
 return s=>vm.runInContext(s,context);
}
function save(p,file){if(real)fs.writeFileSync(process.env.PREVIEW_DIR+'/'+file+'.png',p.toBuffer('image/png'))}
async function run(){
 const api='/api/twin-lab';
 assert.equal((await request('/'))[0],200);
 assert.equal((await request(api,action(userA,'show'),'https://other.example'))[0],403);
 assert.equal((await request(api,action(userA,'show')))[0],200);
 assert.equal(JSON.parse((await request(api,action(userB,'read')))[1]).lights['lab1-S-4-8'],'#fffaaa');
 assert.equal((await request(api,action(userA,'hide')))[0],200);
 const p=page(),ids=Array.from(p('byId.keys()'));
 assert.equal(ids.length,158);assert(ids.every(valid));
 const seen=new Map();
 for(let i=0;i<4;i++){
  for(const hit of p('hits')){
   const id=hit.w.id;seen.set(id,1+(seen.get(id)||0));
   if(!real){p('canvas.onclick({clientX:'+(hit.x+5)+',clientY:'+(hit.y-5.5+hit.sign*2.5)+'})');assert.equal(p('chosen.id'),id)}
  }
  p("choose(byId.get('lab1-S-4-8'));");save(p('canvas'),'view'+i);p('rotate(1)');
 }
 assert.equal(seen.size,158);assert([...seen.values()].every(x=>x===2));
 assert.equal(p('angle'),0);p("$('rain').onclick();$('light').selectedIndex=1;update()");save(p('canvas'),'sunset');
 p("$('rain').onclick();$('season').selectedIndex=0;$('light').selectedIndex=2;update()");save(p('canvas'),'spring');
 p("$('save').onclick()");save(card,'card');assert.equal(p('chosen.id'),'lab1-S-4-8');
 p("$('clear').onclick()");assert.equal(p('chosen'),null);
 const alice=page(true),bob=page(true);
 await Promise.all([alice('sync()'),bob('sync()')]);
 assert.notEqual(alice('session'),bob('session'));
 alice("choose(byId.get('lab1-S-4-8'),'#ff8292')");
 await bob('sync()');assert.equal(bob('Object.keys(lights).length'),0);
 await alice("$('share').onclick()");await bob('sync()');
 assert.equal(bob("lights['lab1-S-4-8']"),'#ff8292');
 assert.equal(bob('published'),false);
 bob("choose(byId.get('lab1-S-4-8'),'#84bcff')");
 await bob("$('share').onclick()");await alice('sync()');
 assert.equal(alice('color'),'#ff8292');assert.equal(alice("lights['lab1-S-4-8']"),'#84bcff');
 await bob("$('share').onclick()");await alice('sync()');
 assert.equal(alice("lights['lab1-S-4-8']"),'#ff8292');
 await alice("$('share').onclick()");await bob('sync()');assert.equal(bob('Object.keys(lights).length'),0);
 console.log('PASS: two isolated clients, private selection, explicit sharing, own colour and undo');
 console.log('PASS: 158 window IDs, 4 views, 2 projections each, selection, card, sharing, collisions, revocation, expiry, HTTP handlers (in memory)');
}
run().catch(e=>{console.error(e);process.exitCode=1});
