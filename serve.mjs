import http from 'node:http';
import {readFile, realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,basename,extname} from 'node:path';

const root=await realpath(fileURLToPath(new URL('.',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
const server=http.createServer(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  if(req.headers.host!=='127.0.0.1:4397')return res.writeHead(403).end();

  if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  try {
    const raw=decodeURIComponent(req.url.split('?')[0]);
    if(!raw.startsWith('/')||raw.includes('..')||/[\\:\0]/.test(raw))throw Error();
    let file=raw.slice(1)||'index.html';
    if(['demo','report','resume'].includes(file))file+='.html';
    if(!/^(?:(?:index|demo|report|kimi-report|resume)\.html|(?:styles|site)\.css|(?:app|site)\.js|data\/content\.js|assets\/[^/.][^/]*\/[^/.][^/]*)$/.test(file))throw Error();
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
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 4397 is in use.':e.code);process.exitCode=1});
server.listen(4397,'127.0.0.1',()=>console.log('http://127.0.0.1:4397/'));
