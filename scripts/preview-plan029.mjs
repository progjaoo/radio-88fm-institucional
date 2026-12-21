import http from 'node:http';
import {readFile} from 'node:fs/promises';
const root=new URL('../docs/design/plan029-area-ouvinte/',import.meta.url);
const files=new Map(['index.html','gestao.html','poc.css','poc.js','icons.svg','shadcn.css','enquete-demo.html','promocoes.html'].map(f=>['/'+f,new URL(f,root)]));
files.set('/',new URL('index.html',root));files.set('/logo.png',new URL('../public/logo-88fm-color.png',import.meta.url));
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',svg:'image/svg+xml',png:'image/png'};
const server=http.createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
 const file=files.get(new URL(req.url,'http://localhost').pathname);if(!file){res.writeHead(404).end();return;}
 try{const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[file.pathname.split('.').pop()],'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"}).end(req.method==='HEAD'?undefined:data);}catch{res.writeHead(404).end();}
});server.listen(Number(process.env.PORT||8129),'127.0.0.1',()=>console.log('POC 029: http://127.0.0.1:'+(process.env.PORT||8129)));
