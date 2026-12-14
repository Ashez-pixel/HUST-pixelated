// Reproduce the screenshots from the standalone entry, without browser state.
const fs=require('node:fs'),sharp=require('sharp');
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('// BEGIN CAMERA')[0];
const {worldData,project,render}=Function(code+';return {worldData,project,render}')();
const scene=worldData();
function frame(d,x,y,z,w,h,trees=true){
 const [a,b]=project(x,y,z,d);
 const m=render(scene,d,trees,Math.round(a-w/2),Math.round(b-h/2),w,h);
 return sharp(Buffer.from(m.pixels.buffer),{raw:{width:w,height:h,channels:4}}).flatten({background:'#add1c2'})
}
async function main(){
 const out='world/';
 const views=[];
 for(let i=0;i<4;i++){
  const input=await frame(i,-220,-274,10,640,396).png().toBuffer();
  views.push({input,left:i%2*648,top:(i>>1)*404})
 }
 await sharp({create:{width:1288,height:800,channels:3,background:'#fff4d8'}}).composite(views).png().toFile(out+'library-views.png');
 await frame(0,-220,-264,10,758,458).resize({width:1516,kernel:'nearest'}).png().toFile(out+'library.png');
 await frame(0,0,65,9,1000,608).png().toFile(out+'south.png');
 await frame(4,466,-628,0,7480,4680,false).resize({width:2670}).png({palette:true}).toFile(out+'streets.png');
 await frame(0,373,-453,0,10460,4970).resize({width:2640}).png({palette:true}).toFile(out+'campus.png')
}
main().catch(e=>{console.error(e);process.exitCode=1});
