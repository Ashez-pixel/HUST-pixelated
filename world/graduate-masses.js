// Both footprints start at the outside of the short wing. Their local
// frames turn 180 degrees relative to one another. Positive v points inward.
function graduateFrame(u){
 const [[x,y],[a,b]]=u.rings[0],len=Math.hypot(a-x,b-y),c=(a-x)/len,s=(b-y)/len;
 return {len,point:(t,v,z)=>[x+c*t+s*v,y+s*t-c*v,z],
  local:(X,Y)=>[(X-x)*c+(Y-y)*s,(X-x)*s-(Y-y)*c]}
}
function graduateMasses(u){
 const {height:h,levels,letter}=u.graduate,{point}=graduateFrame(u);
 const parts=[{role:'rooms',ring:u.rings[0],base:0,top:h,levels}];
 function hut(x,y,w,d,r){
  const ring=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(p=>point(...p).slice(0,2));
  parts.push({role:'lift',ring,base:h,top:h+r})
 }
 hut(9,16,7,10,3.1);
 hut(37,38,9,7,2.2);
 hut(76,3,8,7,letter==='B'?4:2.4);
 return parts
}
// Clear procedural canopy from the entrances only. All surveyed trees are
// applied afterwards, independently of these provisional planting positions.
function graduateGardens(units,trees){
 for(const u of units.filter(g=>g.graduate)){
  const {point,local,len}=graduateFrame(u);
  trees=trees.filter(t=>{
   if(Math.abs(t.x-u.x)>90||Math.abs(t.y-u.y)>76)return true;
   const [a,b]=local(t.x,t.y);
   // B's south-facing diagonal has a narrow strip of young trees at its foot.
   if(u.graduate.letter==='B'&&a>38&&a<92&&b>12&&b<66&&a+b>95&&a+b<115)return false;
   return b< -16||b>32||a< -1||a>72||b>0&&a<17||b>31-(a-42)&&a>42
  });
  const saplings=[[4,-8],[12,-6],[len-4,-8],[len+16,-8],[len+19,1],[23,18]];
  if(u.graduate.letter==='B')saplings.push([53,55],[63,45],[73,35],[83,25]);
  for(const [a,b] of saplings){
   const [x,y]=point(a,b);
   trees.push({x,y,z:0,h:4+a%3,r:1.6+a%2*.3,type:'garden',dx:0,dy:0})
  }
 }
 return trees
}
