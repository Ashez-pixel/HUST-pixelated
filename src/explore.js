function explore(){
const $=id=>document.getElementById(id),view=$('view'),ctx=view.getContext('2d',{alpha:false});
let north=false,vegetation=true;
let atlas=true,imported=null,selected=null;
let {W,H,proj,depth,traffic,pixels,units,owner}=paintAtlas(false,true);
const world=document.createElement('canvas');
function upload(){
world.width=W;world.height=H;
world.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),W,H),0,0);
pixels=null;
}
upload();
const places=[
 ['全校总览',-40,-65,0],['南一楼',0,0,35],['南大门',0,177,6],
 ['校史馆',-11,-199,15],['图书馆老馆',-195,-254,22],['图书馆新馆',-207,-316,34],
 ['南三楼',-196,-57,20],['镜湖',260,-94,0],['醉晚亭',410,-91,15],
 ['中心操场',521,22,0],['光谷体育馆',446,177,25],['逸夫科技楼',-139,-454,40],['南一广场',0,102,0],['南六楼',4,-30,20],['南二楼',-208,6,18],
 ['广场雕像',0,70,18],['喻家山',...local(1355,612),110],['西操场',...local(490,1224),0],
 ['青年园',...local(754,1177),0],['东校区',...local(2445,1360),0],['东区湖畔',...local(2175,1245),0],
 ['山南片区',...local(1500,900),0],['西区宿舍',...local(830,905),0],['东北片区',...local(2288,832),0],
 ['关山口',0,234,0],['光谷大道立交',...local(1816,1765),14],['珞雄路口',...local(495,1720),0],
 ['东九教学楼',...local(2036,1151),20],['光谷体育馆路口',...local(1448,1726),0],['佳园路口',...local(2398,1823),0]
];
let w,h,cx,cy,scale,active=0,labels=false,dirty=true,overview=false;
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,elapsed=0,last=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function limits(){
  const [x,y]=centre();
  [cx,cy]=atlas?proj(clamp(x,-1200,2410),clamp(y,-1830,565)):proj(clamp(x,-700,580),clamp(y,-625,396));
  $('scale').textContent=Math.round(scale*100)+'%';dirty=true;
}
function menu(b){
  $('places').classList.toggle('open',b);$('choose').setAttribute('aria-expanded',String(b));
}
function clearSelection(){if(selected)$('caption').textContent=places[active][0];selected=null;$('info').textContent='';dirty=true}
function select(i){
  menu(false);clearSelection();
  active=(i+places.length)%places.length;
  const next=active===0||active>=16&&active!==24;
  if(!next)showBounds(false);
  if(atlas!==next){atlas=next;stopTiles();repaint()}
  $('motion').style.display=north||atlas?'none':'flex';
  for(const [id,on] of [['all',atlas],['sculpt',active===15],['focus',active===1],['road',active===24]])$(id).classList.toggle('on',on);
  const [name,x,y,z]=places[active];
  overview=!active;
  [cx,cy]=proj(x,y,z*.55);
  scale=clamp(Math.min(w/570,h/315),.78,2.6);
  if(overview){
    [cx,cy]=north?[1450,980]:[2560,1360];
    scale=Math.min((w-36)/(north?2950:4100),Math.max(h-138,150)/(north?1900:1770));
  }
  if(active===12){[cx,cy]=proj(0,77);scale=clamp(Math.min(w/(north?275:660),(h-80)/(north?535:405)),.58,3.1)}
  if(active===24)scale=clamp(Math.min(w/(north?490:570),(h-108)/(north?390:353)),.65,4);
  if(active===15){[cx,cy]=proj(0,70,9);scale=clamp(Math.min(w/145,(h-80)/122),2.3,5)}
  $('caption').textContent=name;
  for(let j=0;j<places.length;j++)$('list').children[j].classList.toggle('on',j===active);
  limits();
}
function fit(){select(0)}
$('road').onclick=()=>select(24);$('all').onclick=fit;$('focus').onclick=()=>select(1);$('sculpt').onclick=()=>{if(north)toggleView();select(15)};
$('find').onsubmit=e=>{
 e.preventDefault();
 const q=$('query').value.trim().toUpperCase();
 if(!q)return;
 const key=/^H?\d{1,3}$/.test(q)?'H'+q.replace('H','').padStart(3,'0'):q;
 const all=atlas?units:imported?imported.units:baseUnits;
 const hit=all.find(v=>v&&(v.id===key||v.way&&key==='W'+v.way))||all.find(v=>v&&v.name&&v.name.toUpperCase().includes(q));
 if(!hit){$('query').setCustomValidity('未找到该楼号或名称');$('query').reportValidity();return}
 $('query').blur();select(0);overview=false;
 selected=units.find(v=>v&&v.id===hit.id);
 [cx,cy]=proj(...local(selected.cx,selected.cy),selected.height*.5+selected.base);
 scale=clamp(Math.min(w/270,h/180),1,4);
 $('caption').textContent=selected.name||selected.id;
 describe();limits()
};
$('query').oninput=()=>$('query').setCustomValidity('');
function describe(){
 $('info').textContent=selected.id+'  '+(selected.name||'待核楼栋')+'  ·  '+(selected.way||selected.original==null?'OSM 轮廓':'截图轮廓')+(selected.levels?' · '+selected.levels+' 层':' · 楼高估绘');
}
const box=$('osmBox');
let controller;
$('import').onclick=()=>{
 const [x,y]=centre(),a=114.40805+x/95980,b=30.51202-y/110870;
 const bbox=[a-.00417,b-.00361,a+.00417,b+.00361].map(n=>n.toFixed(6)).join(',');
 $('downloadArea').href='https://api.openstreetmap.org/api/0.6/map?bbox='+bbox;
 $('osmMsg').textContent='';box.showModal()
};
$('quit').onclick=()=>box.close();
box.onclose=()=>controller?.abort();
$('pickFile').onclick=()=>$('file').click();
function applyMap(text){
 if(text.length>32*1024*1024)throw Error('文件超过 32 MB，请按片区导出');
 const data=readOSM(text);
 imported=data;
 if(atlas)repaint();
 select(0);$('resetOSM').hidden=false;
 if(data.n){
  const unit=data.units.at(-data.n);
  [cx,cy]=proj(...local(unit.cx,unit.cy));scale=clamp(Math.min(w/800,h/470),.6,1.6);overview=false;limits()
 }
 $('info').textContent='本次叠加 '+data.n+' 个 OSM 轮廓、'+data.roads.length+' 段路。配准为估计值，点击还原可撤回。';
 box.close()
}
$('fetchArea').onclick=async()=>{
 const request=new AbortController();controller=request;
 const timer=setTimeout(()=>request.abort(),20000);
 $('fetchArea').disabled=$('pickFile').disabled=true;
 $('osmMsg').textContent='正在读取中心片区…';
 try{
  const response=await fetch($('downloadArea').href,{signal:request.signal,referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const text=await response.text();if(!request.signal.aborted)applyMap(text)
 }catch(e){$('osmMsg').textContent='在线读取失败，可下载片区文件后选择「选文件」。 '+e.message}
 finally{clearTimeout(timer);$('fetchArea').disabled=$('pickFile').disabled=false;controller=null}
};
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 try{
  if(f.size>32*1024*1024)throw Error('文件超过 32 MB，请按片区导出');
  applyMap(await f.text())
 }catch(e){$('osmMsg').textContent='导入失败 · '+e.message}
 $('file').value='';
};
$('resetOSM').onclick=()=>{imported=null;if(atlas)repaint();select(0);$('resetOSM').hidden=true};
function pickBuilding(x,y){
 clearSelection();if(!atlas||comparing)return;
 const a=Math.round((x-w/2)/scale+cx),b=Math.round((y-h/2)/scale+cy);
 if(a<0||b<0||a>=W||b>=H)return;
 const dz=depth[b*W+a]/100;
 for(const z of north?[0]:[dz,0]){
  const u=north?a:Math.round(a/2-(b+z-1478)),v=north?b:Math.round(a/2+(b+z-1478));
  if(u<0||u>=U||v<0||v>=V)continue;
  const id=owner[v*U+u]||owner[(v+1)*U+u-1]||owner[(v-1)*U+u+1];
  if(!id){
   if(u>375&&u<2692&&v>axisY(u,westbound)-11&&v<axisY(u,eastbound)+12){
    const [west,east,note]=roadProfile(u);
    $('info').textContent='珞喻路沿线 · '+note+'\n图示西行 '+west+' 股，东行 '+east+' 股';
    return
   }
   continue
  }
  selected=units[id];
  describe();
  break;
 }
}
let boundsOn=false;
function showBounds(on){
 boundsOn=on;$('key').style.display=on?'flex':'none';
 $('bounds').setAttribute('aria-pressed',String(on));dirty=true
}
$('bounds').onclick=()=>{
 if(!atlas)select(0);
 showBounds(!boundsOn);
};
function paintBounds(left,top){
 if(!north||!atlas||!boundsOn)return;
 const path=(points,color)=>{
  ctx.beginPath();
  for(let j=0;j<points.length;j++){
   const [a,b]=points[j];
   ctx[j?'lineTo':'moveTo'](left+a*scale,top+b*scale)
  }
  ctx.strokeStyle='#fff5d7';ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=2.2;ctx.stroke()
 };
 path(plan.border,'#218999');
 for(const p of plan.walls)path(p,'#df5d2e');
 for(const p of [eastbound,westbound])path(p.filter(t=>t[0]>=375&&t[0]<=2698),'#87489d')
}
function outline(left,top){
 paintBounds(left,top);
 if(!atlas||!selected)return;
 ctx.beginPath();
 for(const ring of selected.p){
  ring.forEach(([x,y],i)=>{
   const [a,b]=proj(...local(x,y),selected.height+selected.base);
   ctx[i?'lineTo':'moveTo'](left+a*scale,top+b*scale)
  });
  ctx.closePath()
 }
 ctx.lineWidth=4;ctx.strokeStyle='#462c25';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#ffd260';ctx.stroke();
 ctx.fillStyle='#ffd05050';ctx.fill('evenodd');
}
function resize(){
  w=view.width=innerWidth;h=view.height=innerHeight;ctx.imageSmoothingEnabled=false;
  if(overview){overview=false;fit()}else if(!scale)select(0);
  dirty=true;
}
function zoom(f,x=w/2,y=h/2){
  const n=clamp(scale*f,Math.min((w-30)/W,Math.max(h-145,140)/H,.4),5);
  cx+=(x-w/2)*(1/scale-1/n);cy+=(y-h/2)*(1/scale-1/n);scale=n;overview=false;limits();
}
function toggleLabels(){
  labels=!labels;$('labels').setAttribute('aria-pressed',String(labels));dirty=true;
}
function motion(){
  const t=running?'暂停动画':'播放动画';
  $('motion').setAttribute('aria-label',t);$('motion').title=t;
  $('motion').firstElementChild.innerHTML=running?'<path d="M8 5v14m8-14v14" stroke-width="4"/>':'<path d="m6 4 13 8-13 8z" fill="currentColor"/>';
}
places.forEach(([name],i)=>{
  const item=document.createElement('button');
  item.innerHTML='<span>'+String(i).padStart(2,'0')+'</span>'+name;
  item.onclick=()=>select(i);$('list').append(item);
  if(i){const pin=document.createElement('button');pin.className='pin';pin.textContent=name;
    pin.onclick=()=>select(i);$('pins').append(pin)}
});
$('choose').onclick=()=>menu(!$('places').classList.contains('open'));
$('prev').onclick=()=>select(active-1);$('next').onclick=()=>select(active+1);
$('brand').onclick=$('home').onclick=()=>select(0);
$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);
$('scale').onclick=()=>zoom(1/scale);$('fit').onclick=fit;
$('labels').onclick=toggleLabels;
$('motion').onclick=()=>{running=!running;motion();dirty=true};
const pointers=new Map();
function gesture(){
  const [[x,y],[a,b]=[x,y]]=pointers.values();
  return [(x+a)/2,(y+b)/2,Math.hypot(a-x,b-y)];
}
let tap;
view.onpointerdown=e=>{
  tap=pointers.size?null:[e.clientX,e.clientY];
  view.setPointerCapture(e.pointerId);menu(false);pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
view.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>5)tap=null;
  const [x,y,d]=gesture();
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
  const [a,b,m]=gesture();
  cx+=(x-a)/scale;cy+=(y-b)/scale;overview=false;
  if(d&&m)zoom(m/d,a,b);else limits();
};
view.onpointerup=e=>{if(tap&&pointers.has(e.pointerId))pickBuilding(e.clientX,e.clientY);tap=null;pointers.delete(e.pointerId)};
view.onlostpointercapture=view.onpointercancel=e=>{pointers.delete(e.pointerId);tap=null};
view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode ? .032 : .0017)),e.clientX,e.clientY)},{passive:false});
window.addEventListener('keydown',e=>{
  if(box.open||e.target===$('query'))return;
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  switch(e.key.toLowerCase()){
    case 'escape':menu(false);clearSelection();break;
    case 'h':select(0);break;
    case 'f':fit();break;
    case 'l':toggleLabels();break;
    case 'n':toggleView();break;
    case 't':toggleTrees();break;
    case '+':case '=':zoom(1.25);break;
    case '-':zoom(.8);break;
    case 'arrowleft':cx-=47/scale;break;
    case 'arrowright':cx+=47/scale;break;
    case 'arrowup':cy-=47/scale;break;
    case 'arrowdown':cy+=47/scale;break;
    default:return;
  }
  e.preventDefault();if(e.key.startsWith('Arrow')){overview=false;limits()}
});
function pins(left,top){
  const used=[];
  for(let i=1;i<places.length;i++){
    const [name,x,y,z]=places[i],pin=$('pins').children[i-1];
    const anchors={1:[1031,1481,24],3:[1024,1324,12],4:[876,1246,24],9:[1486,1507,0],24:[1012,1678,0],15:[1023,1538,16]};
    const [a,b]=atlas&&anchors[i]?proj(...local(...anchors[i]),anchors[i][2]):proj(x,y,z+3),u=a*scale+left,v=b*scale+top-7;
    let visible=labels&&(atlas?i>=16||!!anchors[i]:i<=15||i===24)&&u>30&&u<w-30&&v>54&&v<h-48&&!used.some(([q,r])=>Math.abs(u-q)<86&&Math.abs(v-r)<35);
    pin.style.display=visible?'flex':'none';
    if(visible){pin.style.left=Math.round(u)+'px';pin.style.top=Math.round(v)+'px';pin.classList.toggle('active',i===active);used.push([u,v])}
  }
}
// Sprites are masked against roof, canopy and wall heights.
const coats=['#f04f3c','#ffbd32','#faf6db','#3f91c3','#384e69','#fff7d6','#df8264'];
const actors=[];
for(let j=0;j<57;j++){
  const angle=j*2.4;
  if(j%2)actors.push([-30,86+(j*17.629)%42,1,0,60,1.1+.25*Math.sin(j),(31.127*j*j)%56,false,coats[j%7]]);
  else actors.push([(j%4?1:j%8?-1:1)*(12+Math.abs(Math.cos(angle))*14),36,0,1,126,1.4+.23*Math.cos(j),19.55*j%106,false,coats[j%7]]);
}
function addTraffic(){traffic.forEach(([[x,y],[u,v],width],i)=>{
  const len=Math.hypot(u-x,v-y),a=(u-x)/len,b=(v-y)/len;
  for(let j=0;j<len/16;j++){
    const side=(j+Math.floor(j/8))%2?1:-1,car=width>=10&&(width>25?j%2===0||j%3===1:j%8===0);
    const t=car?(width>25?side*(2.5+5*(j%3))-width*.24:side*width*.24-width*.24):width*.51*side-width*.24;
    actors.push([x-b*t,y+a*t,a,b,len,side*(car?width>25?10:5:1.1+j%5*.16),(i*7.1+j*31.64)%len,car,coats[(i+j*2)%coats.length]]);
  }
});
}
function draw(t){
  requestAnimationFrame(draw);
  if(!dirty&&(atlas||north||!running||t-last<65))return;
  if(running)elapsed+=Math.min(.12,(t-last)/1000);
  last=t;
  const left=Math.round(w/2-cx*scale),top=Math.round(h/2-cy*scale);
  ctx.fillStyle='#a6cdc1';ctx.fillRect(0,0,w,h);
  ctx.imageSmoothingEnabled=scale<.78;
  ctx.drawImage(world,left,top,Math.round(W*scale),Math.round(H*scale));
  if(dirty){pins(left,top);compare(left,top)}dirty=false;
  outline(left,top);if(atlas||north||scale<.45)return;
  for(const [x,y,a,b,len,speed,start,car,color] of actors){
    const d=((start+elapsed*speed)%len+len)%len;
    const [uu,vv]=proj(x+a*d,y+b*d),u=Math.round(uu),v=Math.round(vv);
    const X=Math.round(left+u*scale),Y=Math.round(top+v*scale);
    if(X< -20||X>w+20||Y< -20||Y>h+24||depth[(v-2)*W+u]>260)continue;
    const dot=(i,j,ww,hh,c)=>{
      ctx.fillStyle=c;ctx.fillRect(X+Math.round(i*scale),Y+Math.round(j*scale),Math.max(1,Math.round(ww*scale)),Math.max(1,Math.round(hh*scale)));
    };
    if(car){
      const dir=Math.abs(a)>Math.abs(b)?-1:1;
      for(let k=-5;k<=5;k++){
        const q=Math.floor(dir*k*.5);
        dot(k,q-3,1,5,'#293e4b');dot(k,q-3,1,3,color);
        if(Math.abs(k)<4){dot(k,q-5,1,4,'#375364');dot(k,q-5,1,2,color)}
      }
    }else{
      dot(-1,0,4,1,'#536156');dot(0,-2,1,3,'#273448');
      dot(Math.floor(elapsed*4+start)%2?1:-1,-1,1,2,'#273448');
      dot(-1,-4,3,3,color);dot(-1,-6,2,2,'#633b32');dot(0,-5,1,1,'#ffc78d');
    }
  }
}
function centre(){
  if(atlas)return north?local(cx,cy):local(cx/2-(cy-1478),cx/2+(cy-1478));
  const dx=(cx-2680)/4,dy=(cy-1300)/2;
  return north?[(cx-1480)/2,(cy-1320)/2]:[dx-dy,dx+dy];
}
function toggleView(){
  const [x,y]=centre();
  north=!north;
  menu(false);
  $('mode').textContent=north?'斜视':'俯视';
  $('motion').style.display=north||atlas?'none':'flex';
  $('audit').style.display=north?'flex':'none';
  if(!north){stopTiles();showBounds(false)}
  $('needle').style.transform=north?'rotate(0deg)':'rotate(-63.435deg)';
  repaint();[cx,cy]=proj(x,y);limits();
  if(overview){overview=false;fit()}
}
function repaint(){
  depth=null;
  world.width=1;world.height=1;
  owner=null;units=null;
  ({W,H,proj,depth,traffic,pixels,units,owner}=atlas?paintAtlas(north,vegetation,imported):paint(north,vegetation));
  if(!atlas&&actors.length===57)addTraffic();
  upload();dirty=true;
}
function toggleTrees(){
  vegetation=!vegetation;
  $('treeLayer').setAttribute('aria-pressed',String(vegetation));
  repaint();
}
$('treeLayer').onclick=toggleTrees;
$('orientation').onclick=$('mode').onclick=toggleView;
// 卫星影像只在用户选择比对时显示，独立于像素画布，不参与着色。
const tiles=new Map(),lat=30.51202,lon=114.40805;
let comparing=false;
function stopTiles(){
  comparing=false;$('tiles').replaceChildren();tiles.clear();
  $('mix').style.display='none';$('status').textContent='';
  $('sat').textContent='卫星对照';$('sat').setAttribute('aria-pressed','false');
}
$('sat').onclick=()=>{
  if(comparing)return stopTiles();
  comparing=true;$('mix').style.display='block';$('sat').textContent='收起对照';
  $('sat').setAttribute('aria-pressed','true');dirty=true;
};
$('mix').oninput=()=>{$('tiles').style.opacity=$('mix').value/100};
function compare(left,top){
  if(!north||!comparing)return;
  const ratio=scale*(atlas?metre/2:1);
  const z=ratio<.065?12:ratio<.12?13:ratio<.18?14:ratio<.36?15:ratio<.7?16:ratio<1.42?17:18,N=2**z,phi=lat*Math.PI/180;
  const X=(lon+180)/360*N,Y=(1-Math.asinh(Math.tan(phi))/Math.PI)/2*N;
  const span=40075016.686*Math.cos(phi)*2*ratio/N;
  const x0=left+(atlas?X0:1480)*scale-X*span,y0=top+(atlas?Y0:1320)*scale-Y*span;
  const shown=new Set();
  function count(){
    if(!comparing)return;
    const imgs=[...tiles.values()],failed=imgs.some(a=>a.dataset.state==='error');
    $('status').textContent=failed?(imgs.every(a=>a.dataset.state==='error')?'影像未加载，请检查网络':'部分影像不可用，请检查网络'):imgs.every(a=>a.dataset.state==='ok')?'Esri · Maxar · Earthstar Geographics · GIS Community':'卫星影像加载中…';
  }
  for(let i=Math.floor(-x0/span);i<(w-x0)/span;i++)for(let j=Math.floor(-y0/span);j<(h-y0)/span;j++){
    const k=z+'/'+j+'/'+i;shown.add(k);
    let a=tiles.get(k);
    if(!a){
      a=document.createElement('img');a.alt='';
      a.onload=()=>{a.dataset.state='ok';count()};
      a.onerror=()=>{a.dataset.state='error';a.style.display='none';count()};
      a.referrerPolicy='no-referrer';
      a.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'+k;
      tiles.set(k,a);$('tiles').append(a);
    }
    const l=Math.round(x0+i*span),t=Math.round(y0+j*span);
    Object.assign(a.style,{left:l+'px',top:t+'px',width:(Math.round(x0+(i+1)*span)-l)+'px',height:(Math.round(y0+(j+1)*span)-t)+'px'});
  }
  for(const [k,a] of tiles)if(!shown.has(k)){a.remove();tiles.delete(k)}
  count();
}
motion();resize();window.addEventListener('resize',resize);
$('loading').remove();requestAnimationFrame(draw);
}
requestAnimationFrame(()=>requestAnimationFrame(explore));
