const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const read=n=>fs.readFileSync(n,'utf8');
const part=['raster','ground','intersection','campus','foliage'].map(n=>read('src/'+n+'.js')).join('\n');
const road=read('atlas/boulevard.js');
const plan=JSON.parse(read('atlas/survey.json'));
const paint=Function('plan','const metre=.795;\n'+part+'\n'+road+'\nreturn paint')(plan);
const rect=[1320,680,2400,1200], out=path.resolve('density');
const source=(p,s)=>sharp(Buffer.from(p.pixels.buffer),{raw:{width:p.W,height:p.H,channels:4}}).extract({left:rect[0]*s,top:rect[1]*s,width:rect[2]*s,height:rect[3]*s}).flatten({background:'#a6cdc1'});
const opts={compressionLevel:8};
(async()=>{
 const a=paint(false,true,1);
 const b=paint(false,true,2);
 assert.deepEqual(a.buildings,b.buildings);assert.deepEqual(a.forest,b.forest);
 assert.deepEqual(a.avenues,b.avenues);
 for(const [x,y,z] of [[0,0,32],[0,70,17],[-190,-312,29],[0,242,0]]){
  let p=a.proj(x,y,z),q=b.proj(x,y,z);
  assert(q[0]===p[0]*2&&q[1]===p[1]*2)
 }
 console.log('matched',a.buildings.length,a.forest.length,a.avenues.length);
 for(const [s,p] of [[1,a],[2,b]]){
  await source(p,s).png(opts).toFile(out+'/'+s+'x.png')
 }
 const file=s=>out+'/'+s+'x.png';
 const zoom=(s,left,top,w,h,M)=>sharp(file(s)).extract({left:s*(left-rect[0]),top:s*(top-rect[1]),width:w*s,height:h*s}).resize({width:w*M,kernel:'nearest'}).png().toBuffer();
 const frames=[];
 for(const s of [1,2])frames.push({input:await zoom(s,2530,1140,342,234,4),left:(s-1)*1376,top:0});
 await sharp({create:{width:2744,height:936,channels:3,background:'#ffefcf'}}).composite(frames).png().toFile('south-compare.png');
 await sharp(await zoom(2,2330,1010,1080,680,2)).toFile('south-2x.png');
 const page=read('density/view.html').replace('~LOW~',fs.readFileSync(file(1)).toString('base64')).replace('~HIGH~',fs.readFileSync(file(2)).toString('base64'));
 fs.writeFileSync('pixel-hust-density.html',page)
})()
