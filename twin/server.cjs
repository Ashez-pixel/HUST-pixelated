// Development only. No account registry, request logs, disk writes or third-party libraries.
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto');
const html=fs.readFileSync(__dirname+'/window-lab.html');
function valid(id){
  if(typeof id!=='string')return false;
  const m=/^lab1-([WSEN])-([1-5])-(10|[1-9])$/.exec(id);
  return !!m&&(!'WE'.includes(m[1])||+m[3]<=6)&&!(m[1]==='S'&&m[2]==='1'&&[5,6].includes(+m[3]));
}
function createRoom(){
 const active=new Map();
 return function handle(body,now=Date.now()){
  if(!body||typeof body!=='object')return [400,{}];
  const {action,session,id,color}=body;
  if(!['show','hide','read'].includes(action))return [400,{}];
  if((session||action!=='read')&&(typeof session!=='string'||!/^[a-f0-9]{48}$/.test(session)))return [400,{}];
  const owner=session?crypto.createHash('sha256').update(session).digest('hex'):null;
  for(const [key,p] of active)if(p.until<=now)active.delete(key);
  if(action==='show'){
    if(!valid(id)||typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color))return [400,{}];
    if(active.size>=1000&&!active.has(owner))return [429,{}];
    active.delete(owner);active.set(owner,{id,color,until:now+600000});
  }else if(action==='hide')active.delete(owner);
  const lights={};
  for(const {id,color} of active.values())lights[id]=color;
  return [200,{version:'window-lab-1',now,lights,mine:active.get(owner)||null}];
 };
}
function createServer(){
 const room=createRoom();
 return http.createServer(async (req,res)=>{
   const send=(code,data={},mime='application/json')=>{
     res.writeHead(code,{'Content-Type':mime,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
     res.end(Buffer.isBuffer(data)?data:JSON.stringify(data));
   };
   if(req.method==='GET'&&['/','/window-lab.html'].includes(req.url))return send(200,html,'text/html; charset=utf-8');
   if(req.url!=='/api/twin-lab')return send(404);
   if(req.method==='GET')return send(...room({action:'read'}));
   if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+req.headers.host)return send(403);
   try{
     let raw='';
     for await(const chunk of req){raw+=chunk;if(raw.length>1024)return send(413)}
     return send(...room(JSON.parse(raw)));
   }catch{return send(400)}
 });
}
if(require.main===module)createServer().listen(8048,'127.0.0.1',()=>console.log('http://127.0.0.1:8048/'));
module.exports={createRoom,createServer,valid};
