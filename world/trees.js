// Eight botanical silhouettes. Each bough and its leaf clusters have 3-D
// coordinates shared by the sun and the five views. Dimensions are normalised
// by specimen radius and height, never resampled from a photograph.
const GROVE=[
 ['梧桐 · 平展','242b23 313c28 46512b 5e6b30 788735 919e3b aeb547 c6c867',7,.19,.62,.292],
 ['梧桐 · 高叉','232c23 343e25 48532a 616b2c 7b852e 949d36 b3b74a caca6a',6,.245,.68,.278],
 ['常绿阔叶','192924 25392a 354b2d 465f32 647838 839444 a0a956 b8bc70',9,.25,.65,.37],
 ['庭园小乔木','2d3625 39472a 505e2e 6b7a36 889a41 a4af50 bbc360 d8d77a',7,.22,.62,.4],
 ['雪松','1d302a 2b4336 375345 49634a 607853 769061 90a570 b6b782',10,0,0,0],
 ['尖塔形针叶','232f26 2c402d 3c5032 52673c 627f46 829454 9daa62 b3bc73',9,0,0,0],
 ['山林阔叶','232c23 303d24 47532b 5b6730 758636 98a445 b4b851 ccce76',7,.21,.68,.31],
 ['香樟形','1f3029 2d3f2e 455431 5b7038 72893d 94a349 b6bc5a d0cd72',8,.15,.59,.38]
].map(([name,cs,n,fork,belt,spread])=>({name,pal:colors(cs),n,fork,belt,spread}));
function variant(t){
 const h=(Math.imul(Math.round(t.x*4),17327)^Math.imul(Math.round(t.y*4),7907))>>>0;
 return {index:t.form??({plane:h%2,camphor:7,broad:t.z>0?6:2,garden:3,cedar:4,conifer:5}[t.type]??2),turn:(h>>>5)%5}
}
const CROWNS=new Map(), treeMemo=new Map();
function specimen(index,turn){
 const key=index*8+turn;
 if(treeMemo.has(key))return treeMemo.get(key);
 const {n,fork,belt,spread}=GROVE[index],branches=[],leaves=[];
 let seed=(index+1)*2219+turn*931;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const twig=(p,q,r)=>branches.push([p,q,r]);
 const curl=(a,r,z)=>[r*Math.cos(a),r*Math.sin(a),z];
 const conifer=index===4||index===5;
 function bunch(x,y,z,r,d,tone){
  leaves.push([x,y,z,r*.7,d*.74,tone-.75]);
  for(let i=0;i<10;i++){
   const a=i*2.4+rand()*.7,v=.49+rand()*.4,h=rand()*1.06-.5;
   leaves.push([x+Math.cos(a)*r*v,y+Math.sin(a)*r*v,z+h*d,r*(.24+rand()*.26),d*(.31+rand()*.31),tone+rand()*1.6-.82+h])
  }
  leaves.push([x-.07*r,y+.1*r,z+.56*d,r*.49,d*.47,tone+.4])
 }
 const start=[0,0,0],trunk=[.025,-.03,conifer?.91:fork];
 twig(start,trunk,1.36);
 if(conifer){
  for(let j=0;j<n;j++){
   const f=j/n,r=(1-.9*f)*(index===4?1.16:.78),z=(index===4?.25:.13)+(index===4?.7:.85)*f;
   for(let i=0;i<7;i++){
    const a=2.4*i+j*1.5+turn*.4,t=r*(.63+rand()*.25),tip=curl(a,t,z-(index===4?.062:.035)+rand()*.04);
    twig([0,0,z+.03],tip,.32);
    leaves.push([tip[0]*.51,tip[1]*.51,z,r*.49,index===4?.051:.085,f-.65]);
    leaves.push([...tip,r*(.20+rand()*.12),index===4?.029:.052,f+rand()-.8])
   }
  }
  bunch(0,0,.915,.15,.085,1)
 }else{
  for(let j=0;j<n;j++){
   const a=j*2.39996+.3*rand()+turn,reach=.57+rand()*.34,high=belt+(rand()-.5)*.33;
   const bend=curl(a+.32,.18+rand()*.17,fork+.15+rand()*.08),tip=curl(a,reach*.78,high-.035);
   twig(trunk,bend,.89);twig(bend,tip,.62);
   for(const side of [-1,1]){
    const end=curl(a+side*.28,reach*(.86+rand()*.24),high+rand()*.145-.052);
    twig(tip,end,.39);bunch(...end,spread*(.8+rand()*.38),.115+rand()*.053,rand()-.58);
   }
  }
  for(let j=0;j<(index<2?3:5);j++){
   const q=curl(2.39*j+turn,.22+rand()*.205,.785+rand()*.107);
   twig(trunk,q,.59);
   bunch(...q,spread*1.14,.14,rand()*.65+.12)
  }
 }
 // Tiny outer sprays remain visible but share the shadow of a larger spray.
 const shadowLeaves=leaves.filter((p,i)=>conifer?i%2===0||p[3]>.17:i%12===0||i%12===11||p[3]>.133);
 const model={leaves,branches,shadowLeaves};treeMemo.set(key,model);return model
}
// Keep persistent corrections separate from procedural planting. One survey
// record can change a single tree without advancing the neighbourhood RNG.
function applySurvey(forest,patches,alt,ix){
 const id=(x,y)=>'T'+Math.round(10*x)+'_'+Math.round(10*y);
 for(const t of forest)t.id=id(t.x,t.y);
 const byId=new Map(forest.map(t=>[t.id,t]));
 for(const [key,p] of Object.entries(patches)){
  const t=byId.get(key);
  if(p.remove){if(!t)throw Error('Unknown tree '+key);byId.delete(key);continue}
  const next={...t,...p,id:key};
  if(![next.x,next.y,next.h,next.r].every(Number.isFinite)||!(next.h>0&&next.r>0&&next.r<25&&next.h<55)||!GROVE[variant(next).index])throw Error('Invalid specimen '+key);
  next.z=alt[ix(next.x,next.y)]||0;byId.set(key,next)
 }
 for(const t of byId.values())t.label=GROVE[variant(t).index].name;
 return [...byId.values()]
}
