import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const argv=process.argv.slice(2),get=(key,fallback)=>argv.includes(key)?argv[argv.indexOf(key)+1]:fallback;
const root=resolve('.'),host=get('--host','127.0.0.1'),port=Number(get('--port','8080')),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
http.createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));if(!file.startsWith(root+sep)||pathname.split('/').some(p=>p.startsWith('.'))||!(extname(file) in types)){res.writeHead(404);res.end('Not found');return}let body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-cache'});res.end(body)}catch{res.writeHead(404);res.end('Not found')}}).listen(port,host,()=>console.log('Game ready at http://'+host+':'+port));
