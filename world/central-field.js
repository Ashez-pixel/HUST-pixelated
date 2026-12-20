// OSM way geometry supplies the venue and pitch layout. Painted lane offsets,
// goals and the canopy bays are inferred from the user's partial aerial view.
function centralField(){
 const g=plan.grounds;
 const [teal,rubber,red,chalk,paint,turf,lime,hard,blue,sky,rail]=
  colors('247e94 9f4438 b65542 f5f0d7 d9957c 347431 83af35 b1bcc1 1464af 4c98c6 3a665e');
 const stroke=(x,y,u,v,c=chalk,z=.35)=>line([x,y,z],[u,v,z],c);
 const path=(pts,c,z)=>pts.forEach(([x,y],i)=>stroke(x,y,...pts[(i+1)%pts.length],c,z));
 const circle=(x,y,r,c)=>path(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]),c,.43);
 // Keep the narrow blue apron clear of the paths outside the oval.
 const apron=g.track.ring.map(([x,y])=>[573+(x-573)*1.12,-25+(y+25)*1.082]);
 capRings([apron],.04,teal);
 rect(501,-100,25,149,teal,.05);
 capRings([g.track.ring],.09,rubber);
 // Draw eight lanes with straight sides tangent to both semicircles.
 for(let j=0;j<=8;j++){
  const r=36+1.22*j,pts=[];
  for(const d of [-1,1])for(let k=0;k<=52;k++){
   const a=k*Math.PI/52;
   pts.push([573+d*r*Math.cos(a),-25.4+d*(42.8+r*Math.sin(a))])
  }
  path(pts,j%4?paint:chalk,.16);
  stroke(573-r,-96,573-r,46,j%4?paint:chalk,.17);
  if(j<8)stroke(573-r,16-j*.94,573-r-1.2,16-j*.94,chalk,.25)
 }
 for(const y of [-69,17,19])stroke(527,y,537,y);
 capRings([g.infield.ring],.2,red);
 for(const [,x,y,w,d] of g.pads)rect(x,y,w,d,rubber,.23,paint);
 const [,x,y,w,d]=g.pitch,cx=x+w/2,cy=y+d/2;
 for(let i=0;i<20;i++)rect(x,y+i*d/20,w,d/20,i%2?turf:lime,.3);
 path([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],chalk,.4);
 stroke(x,cy,x+w,cy);circle(cx,cy,9.15,chalk);
 for(const s of [-1,1]){
  const by=cy+s*d/2;
  for(const [a,b] of [[20,16.5],[9.2,5.5]]){
   stroke(cx-a,by,cx-a,by-s*b);stroke(cx+a,by,cx+a,by-s*b);
   stroke(cx-a,by-s*b,cx+a,by-s*b)
  }
  for(const u of [cx-3.66,cx+3.66])line([u,by,.4],[u,by,2.8],white);
  stroke(cx-3.66,by,cx+3.66,by,white,2.8)
 }
 const [,jx,jy,jw,jd]=g.jump;
 rect(jx,jy,jw,jd,rubber,.19,paint);
 for(let i=1;i<=3;i++)stroke(jx+i*jw/4,jy,jx+i*jw/4,jy+jd,paint);
 for(const y of [jy,jy+jd-8])rect(jx+.7,y,jw-1.4,8,concrete,.45,white);
 rect(429,-141,73,180,hard,.1);
 for(const [,x,y,w,d] of g.basketball){
  rect(x,y,w,d,blue,.2,sky);
  const u=x+w/2,v=y+d/2;
  stroke(x,v,x+w,v,sky);circle(u,v,1.9,hard);
  for(const s of [-1,1]){
   const end=v+s*d/2;
   rect(u-2.45,end,4.9,-s*5.7,hard,.3);
   circle(u,end-s*5.7,1.8,hard);
   const a=end+s*.62,b=end-s*1.2;
   line([u,a,.4],[u,a,3.5],rail);
   line([u,a,3.5],[u,b,3.5],jade);
   stroke(u-.92,b,u+.92,b,white,3.7)
  }
 }
 const [,bx,by,bw,bd]=g.bed;
 rect(bx,by,bw,bd,darkGrass,.24,ivory);
 for(const [,x,y,w,d] of g.volleyball){
  rect(x,y,w,d,blue,.22,white);
  for(const u of [x,x+w])line([u,y+d/2,.2],[u,y+d/2,2.6],ink);
  stroke(x,y+d/2,x+w,y+d/2,white,2.6)
 }
 const [,a,b,width,len]=g.stand;
 for(let i=0;i<10;i++){
  const left=a+i*width/10,h=4.9-i*.45;
  box(left,b,width/10,len,.14,h,i%2?rgb('db8067'):rgb('efaa8d'),grey,rust,rust);
  for(let y=b+7;y<b+len;y+=12)rect(left,y,width/10,1.4,concrete,h+.24)
 }
 const cols=colors('fff4d9 e9d8b4 f2e7cb fff8e8');
 for(let i=0;i<8;i++){
  const y=b+(len-72)/2+i*9;
  const p=[[a-1,y,9],[a+width+1,y,8],[a+width+1,y+9,8],[a-1,y+9,9]];
  for(let j=0;j<4;j++)face([p[j],p[(j+1)%4],[a+4,y+4.5,11.3]],cols[j]);
  line(p[0],p[1],rust);line(p[1],p[2],deepTile);
  for(const j of [0,1])line([p[j][0],y,.25],p[j],rust)
 }
}
