// Reproduce the screenshots from the standalone entry, without browser state.
const fs=require('node:fs'),sharp=require('sharp');
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('// BEGIN CAMERA')[0];
const {worldData,project,render}=Function(code+';return {worldData,project,render}')();
const scene=worldData();
function frame(d,x,y,z,w,h,trees=true,night=false){
 const [a,b]=project(x,y,z,d);
 const m=render(scene,d,trees,Math.round(a-w/2),Math.round(b-h/2),w,h,night);
 return sharp(Buffer.from(m.pixels.buffer),{raw:{width:w,height:h,channels:4}}).flatten({background:night?'#111e32':'#add1c2'})
}
async function main(){
 const out='world/';
 const shot=async(name,d,x,y,z,w,h,scale,night=false)=>frame(d,x,y,z,w,h,true,night)
  .resize({width:w*scale,kernel:'nearest'}).png().toFile(out+name+'.png');
 if(!process.argv.some(arg=>['--west','--east','--phd','--trees'].includes(arg))){
  await shot('mechanical',3,367,-467,6,858,448,2);
  await shot('old-phd',4,453,-426,0,934,368,2);
  await shot('central-field',3,530,-32,0,917,501,2);
  await shot('central-parking',3,-35,-328,0,591,333,2);
  await frame(2,-716,-492,9,205,128,false).resize({width:1025,kernel:'nearest'}).png().toFile(out+'west-one-ne.png');
  if(process.argv.includes('--aerial'))return
 }
 if(!process.argv.includes('--east')){
  await shot('graduate',3,-803,-593,17,726,364,2);
  await shot('graduate-a',3,-862,-575,27,344,269,3);
  await shot('graduate-b',0,-753,-612,25,382,292,3);
  await shot('graduate-night',3,-803,-593,17,726,364,2,true);
  if(process.argv.includes('--phd'))return;
  await shot('west-dorms',3,-772,-503,7,545,272,2);
  await shot('west-one',1,-725,-492,7,236,131,4);
  await shot('west-one-night',1,-725,-492,7,236,131,4,true);
  await frame(0,-740,-535,7,225,166,false).resize({width:900,kernel:'nearest'}).png().toFile(out+'west-two.png');
  await frame(3,-817,-511,7,269,148,false).resize({width:1076,kernel:'nearest'}).png().toFile(out+'west-four.png');
  await shot('west-six',3,-747,-374,7,390,180,3);
  await frame(3,-747,-374,7,390,180,false).resize({width:1170,kernel:'nearest'}).png().toFile(out+'west-six-south.png');
  await shot('west-dining',3,-779,-439,11,868,473,2);
  await shot('west-labs',3,-715,-57,14,966,460,2);
  await shot('west-field',3,-735,-238,7,1190,680,1);
  if(process.argv.includes('--west'))return
 }
 await shot('yunyuan',3,1745,-682,11,554,304,3);
 await shot('dorm5',0,1789,-684,11,332,207,4);
 await shot('canteen',3,1699,-702,6,345,219,4);
 await shot('canteen-night',3,1699,-702,6,345,219,4,true);
 await shot('river',3,1639,-337,0,430,253,3);
 await shot('wisco',2,1699,-80,11,268,186,5);
 await shot('computer',3,1567,-226,20,805,445,2);
 await shot('theatre',2,1600,-244,16,486,266,3);
 await shot('roads',4,1615,-343,0,1044,836,1);
 if(process.argv.includes('--east'))return;
 const forest=[17,19,13,6,22,16,14,15].map((h,i)=>({
  x:520+(i-3.5)*23,y:-460+(i-3.5)*23,z:0,h,r:[8.8,8.1,6,3.5,7.4,4.8,6.4,7.1][i],form:i
 }));
 const patch={forest,units:[],lamps:[],arena:[],roads:[],walls:[],ix:()=>0,alt:[0],land:[1]};
 const row=render(patch,0,true,120-394,-980-78,788,102);
 await sharp(Buffer.from(row.pixels.buffer),{raw:{width:788,height:102,channels:4}})
 .resize({width:1576,kernel:'nearest'}).png().toFile(out+'trees.png');
 if(process.argv.includes("--trees"))return;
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
