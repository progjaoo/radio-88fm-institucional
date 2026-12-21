import http from 'node:http';
import { readFile } from 'node:fs/promises';
const base='docs/design/plan018-anuncie/', v=base+'v2/';
const files=new Map(['','index.html','programa.html','proposta.html','catalogo.html','formato.html','guia.html','busca.html','design.html'].map(n=>['/'+n,v+'index.html']));
for(const n of ['vitrine.css','vitrine.js'])files.set('/'+n,v+n);
files.set('/tokens.css',v+'replica/design/tokens.css');
for(const n of ['estilo.css','portal.js'])files.set('/'+n,base+n);
for(const p of ['public/logo-88fm-color.png','public/downloads/radio88-midia-kit-2026-11.pdf','src/assets/logoheadsvg.svg','src/assets/anuncie/sede-radio88.jpg','src/assets/anuncie/midia-kit-capa.jpg',...['betinho','leticia','dario','lualves','regis','lugomes','geraldojose1','uelison','geraldoalb'].map(n=>'src/assets/locutores-atual/'+n+'.png')])files.set('/'+p,p);
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png',jpg:'image/jpeg',pdf:'application/pdf',svg:'image/svg+xml'};
http.createServer(async(req,res)=>{
 const f=files.get(req.url.split('?')[0]);
 if(!f||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end();
 try{const data=await readFile(new URL('../'+f,import.meta.url));res.writeHead(200,{'Content-Type':mime[f.split('.').pop()],'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}).end(req.method==='HEAD'?undefined:data);}catch{res.writeHead(404).end();}
}).listen(Number(process.env.PORT||8108),'127.0.0.1',()=>console.log('Vitrine local em 127.0.0.1:'+ (process.env.PORT||8108)));
