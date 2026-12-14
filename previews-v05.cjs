const fs=require('node:fs'),sharp=require('sharp');
const code=fs.readFileSync('pixel-hust-v05.html','utf8').split('<script>')[1].split('function explore')[0];
const {paint,paintAtlas}=Function(code+';return {paint,paintAtlas}')();
async function frame(s,name,left,top,width,height,zoom=1){
 let img=sharp(Buffer.from(s.pixels.buffer),{raw:{width:s.W,height:s.H,channels:4}})
    .extract({left,top,width,height}).flatten({background:'#a6cdc1'});
 if(zoom!==1)img=img.resize({width:width*zoom,kernel:'nearest'});
 await img.png().toFile(name+'.png')
}
(async()=>{
 const atlas=paintAtlas(false,true);
 await frame(atlas,'pixel-hust-v05',490,462,4160,1826);
 const top=paintAtlas(true,true);
 await frame(top,'north-v05',0,0,2944,1962);
 await frame(top,'luoyu-v05',330,1464,2400,478,2);
 await frame(paint(false,true),'guanshankou-v05',2872,1292,578,462,3);
 await frame(paint(true,true),'junction-v05',1190,1580,580,450,3);
})()
