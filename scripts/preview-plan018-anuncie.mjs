// The preview serves only the mockup and the institutional assets it references.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
const dir='docs/design/plan018-anuncie/';
const files=new Map([['/',dir+'index.html']]);
for(const f of ['index.html','programa.html','proposta.html','portal.js','estilo.css'])files.set('/'+f,dir+f);
for(const f of ['src/assets/logoheadsvg.svg','src/assets/anuncie/sede-radio88.jpg','public/logo-88fm-color.png','public/downloads/radio88-midia-kit-2026-11.pdf',...['betinho','leticia','dario','lualves','regis','lugomes','geraldojose1','uelison','geraldoalb'].map(n=>'src/assets/locutores-atual/'+n+'.png')])files.set('/'+f,f);
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf'};
http.createServer(async(req,res)=>{
 const f=files.get(req.url.split('?')[0]);
 if(!f||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return;}
 try{const body=await readFile(new URL('../'+f,import.meta.url));
 res.writeHead(200,{'Content-Type':types[f.split('.').pop()],'Cache-Control':'no-store','X-Robots-Tag':'noindex','Content-Security-Policy':"default-src 'self'; connect-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"}).end(req.method==='HEAD'?undefined:body);}
 catch{res.writeHead(404).end();}
}).listen(Number(process.env.PORT||8098),'127.0.0.1',()=>console.log('POC de Anuncie pronta.'));
