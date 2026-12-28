import http from 'node:http';
import {readFile, realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,basename,extname} from 'node:path';

const root=await realpath(fileURLToPath(new URL('.',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
// Only expose the workshop actions used by this portfolio on the loopback listener.
const origin='http://127.0.0.1:4380';
const forge='http://127.0.0.1:4321';
const imagePath=/^\/api\/image\/[a-f0-9]{64}$/;
const actions=new Set(['/api/create-game','/api/revise-game','/api/generate-asset']);

function json(res,code,payload){
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(payload));
}
function safeResponse(value){
  return !/(?:sk-(?:ms-)?[\w-]{15,}|Bearer\s+[\w.-]{14,}|AKLT[\w]{18,}|ghp_\w{20,})/i.test(value);
}
// A rolling 24-hour window per peer and operation. Never trust X-Forwarded-For
// on this direct loopback listener. A production proxy must validate it first.
const windowMs = 24*60*60*1000;
const limits=new Map();
for(const [action,kind] of [['create-game','CREATE'],['generate-asset','IMAGE'],['revise-game','REVISE']]){
  const raw=process.env['PORTFOLIO_DAILY_'+kind+'_LIMIT']?.trim();
  if(/^\d+$/.test(raw)&&Number.isSafeInteger(+raw)&&+raw>0) limits.set('/api/'+action,+raw);
}
const buckets=new Map();
function prune(queue,now){
  while(queue.length && queue[0]<=now-windowMs)queue.shift();
}
setInterval(()=>{
  for(const [key,queue] of buckets){
    prune(queue,Date.now());
    if(!queue.length)buckets.delete(key);
  }
},3600000).unref();
function reserve(req,path){
  const limit=limits.get(path);
  if(!limit)return true;
  const key=req.socket.remoteAddress+'|'+path,now=Date.now();
  const queue=buckets.get(key)||[];
  prune(queue,now);
  if(queue.length>=limit)return false;
  queue.push(now);buckets.set(key,queue);
  return true;
}
const offline=error=>({online:false,offline:true,error});
async function relay(req,res){
  const path=req.url, image=imagePath.test(path);
  const info=path==='/api/health';
  if(!image&&!info&&!actions.has(path))return json(res,404,{error:'该接口未开放'});
  if(req.method!==(image||info?'GET':'POST'))return json(res,405,{error:'方法不支持'});
  if(req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin && req.headers.origin!==origin))
    return json(res,403,{error:'仅允许本站访问'});
  const cancel=new AbortController();
  res.once('close',()=>cancel.abort());
  const timeout=setTimeout(()=>cancel.abort(),info?2500:180000);
  try{
    const opts={method:req.method,signal:cancel.signal,redirect:'error'};
    if(req.method==='POST'){
      if(req.headers.origin!==origin || req.headers['x-cardforge']!=='portfolio' ||
        req.headers['content-type']?.split(';')[0]!=='application/json')return json(res,403,{error:'只接受本页的操作'});
      let raw='';req.setEncoding('utf8');
      for await(const piece of req){raw+=piece;if(raw.length>250000)return json(res,413,{error:'游戏内容过长'})}
      if(!safeResponse(raw))return json(res,400,{error:'请移除输入中的凭据后重试'});
      let input;
      try{input=JSON.parse(raw)}catch{return json(res,400,{error:'无效的 JSON'})}
      if(!safeResponse(JSON.stringify(input)))return json(res,400,{error:'请移除输入中的凭据后重试'});
      if(!input || typeof input!=='object'||Array.isArray(input))return json(res,400,{error:'请求格式错误'});
      if(!reserve(req,path))return json(res,429,offline('今天的操作次数已用完，已切换到离线原型引擎。'));
      delete input.model;delete input.localOnly;
      opts.headers={'Content-Type':'application/json'};
      opts.body=JSON.stringify(input);
    }
    const r=await fetch(forge+path,opts);
    if(image){
      if(!r.ok || !r.headers.get('content-type')?.startsWith('image/jpeg'))return res.writeHead(404).end();
      const bytes=Buffer.from(await r.arrayBuffer());
      return res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private, max-age=86400'}).end(bytes);
    }
    const d=await r.json();
    if(!safeResponse(JSON.stringify(d)))throw Error();
    if(info){
      if(!r.ok||d.app!=='CardForge')throw Error();
      return json(res,200,{online:true,kimi:{configured:!!d.kimi?.configured,model:d.kimi?.fastModel},
        ark:{configured:!!d.ark?.configured,model:d.ark?.model,limit:d.ark?.limit,remaining:d.ark?.remaining}});
    }
    if(!r.ok){
      const msg=String(d.error||'');
      const reason=/余额|欠费|额度不足/.test(msg)?'模型账户余额不足':/上限|预算/.test(msg)?'生图额度已用完':/超时|timeout/i.test(msg)?'生成超时':/密钥|未检测|401|鉴权/.test(msg)?'请检查工坊服务端的模型配置':/频繁|429|限流/.test(msg)?'请求频繁，请稍后再试':'模型请求未完成，请重试或切换离线模式';
      return json(res,200,offline(reason+'，已切换到离线原型引擎。'));
    }

    if(path==='/api/generate-asset'){
      if(!imagePath.test(d.url))throw Error();
      return json(res,200,{url:d.url,cached:!!d.cached});
    }
    if(path==='/api/create-game'&&(!d.config||d.local))return json(res,200,offline('Kimi 未连接，已切换到离线原型引擎。'));
    return json(res,200,d);
  }catch{
    if(!res.destroyed)json(res,200,info?{online:false}:offline('暂时无法连接工坊，已切换到离线原型引擎。'));
  }finally{clearTimeout(timeout)}
}

const server=http.createServer(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  if(req.headers.host!=='127.0.0.1:4380')return res.writeHead(403).end();
  if(req.url.startsWith('/api/'))return relay(req,res);
  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  try {
    const raw=decodeURIComponent(req.url.split('?')[0]);
    if(!raw.startsWith('/')||raw.includes('..')||/[\\:\0]/.test(raw))throw Error();
    let file=raw.slice(1)||'index.html';
    if(['demo','report','resume'].includes(file))file+='.html';
    if(!/^(?:(?:index|demo|report|resume)\.html|styles\.css|app\.js|data\/content\.js|assets\/[^/.][^/]*\/[^/.][^/]*)$/.test(file))throw Error();
    const path=await realpath(resolve(root,file));
    const ext=extname(path);
    if(!path.startsWith(root+sep)||!types[ext]) throw Error();
    const data=await readFile(path);
    const headers={'Content-Type':types[ext],'Content-Length':data.length,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'};
    if(ext==='.mp4'){
      headers['Accept-Ranges']='bytes';
      const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/i);
      if(req.method==='GET' && range && (range[1]||range[2])){
        const start=range[1]?Number(range[1]):Math.max(0,data.length-Number(range[2]));
        const end=range[1]&&range[2]?Math.min(Number(range[2]),data.length-1):data.length-1;
        if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+data.length}).end();
        headers['Content-Range']='bytes '+start+'-'+end+'/'+data.length;
        headers['Content-Length']=end-start+1;
        return res.writeHead(206,headers).end(data.subarray(start,end+1));
      }
    }
    if(ext==='.docx') headers['Content-Disposition']="attachment; filename=\"Kimi-report.docx\"; filename*=UTF-8''"+encodeURIComponent(basename(path));
    res.writeHead(200,headers).end(req.method==='HEAD'?undefined:data);
  }catch{res.writeHead(404).end('Not found')}
});
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 4380 is in use.':e.code);process.exitCode=1});
server.listen(4380,'127.0.0.1',()=>console.log('http://127.0.0.1:4380/'));
