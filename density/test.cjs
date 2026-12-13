const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const code=fs.readFileSync('pixel-hust-density.html','utf8').split('<script>')[1].split('</script>')[0];
for(const [w,h]of [[1440,900],[390,844],[844,390]]){
 let seen;
 const ctx={fillRect(){},drawImage(im,...p){seen=[im,...p]}};
 const elem=()=>({setAttribute(){},setPointerCapture(){},getContext(){return ctx},addEventListener(n,f){this[n]=f}});
 const nodes={},list=Array.from({length:6},elem);
 const doc={getElementById:i=>nodes[i]??=elem(),querySelectorAll:()=>list};
 class Img{set src(s){this.url=s;this.onload()}}
 const app=Function('window','document','Image','innerWidth','innerHeight','requestAnimationFrame',code+';return {layers,view:()=>[x,y,z]}')(elem(),doc,Img,w,h,f=>f());
 assert.equal(seen[0],app.layers[0]);
 const base=app.view();nodes.b.onclick();assert.deepEqual(app.view(),base);assert.equal(seen[0],app.layers[1]);nodes.a.onclick();assert.deepEqual(app.view(),base);assert.equal(seen[0],app.layers[0]);
 const old=app.layers[0].url;
 for(const b of list){b.onclick();assert.equal(app.layers[0].url,old);assert(app.view().every(Number.isFinite))}
 nodes.plus.onclick();const v=app.view();
 nodes.scene.onpointerdown({pointerId:1,clientX:200,clientY:240});
 nodes.scene.onpointermove({pointerId:1,clientX:150,clientY:245});
 assert(app.view()[0]>v[0]);const pos=app.view();nodes.b.onclick();assert.deepEqual(app.view(),pos);
 nodes.scene.wheel({deltaY:-100,clientX:200,clientY:200,preventDefault(){}});assert(app.view()[2]>pos[2]);
 console.log(w,h,'OK')
}
(async()=>{
 const text=fs.readFileSync('pixel-hust-v05.html','utf8').split('<script>')[1].split('function explore')[0];
 const baseline=Function(text+';return paint()')();
 const original=await sharp(Buffer.from(baseline.pixels.buffer),{raw:{width:baseline.W,height:baseline.H,channels:4}}).extract({left:1320,top:680,width:2400,height:1200}).flatten({background:'#a6cdc1'}).raw().toBuffer();
 const a=await sharp('density/1x.png').raw().toBuffer(),b=await sharp('density/2x.png').raw().toBuffer();
 assert(original.equals(a));assert.equal(b.length,4*a.length);
 console.log('A identical to v05 original. B = 4 × pixels.');
})()
