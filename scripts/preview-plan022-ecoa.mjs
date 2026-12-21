import http from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../docs/design/plan022-ecoa/', import.meta.url);
const kit = new URL('../public/downloads/radio88-midia-kit-2026-11.pdf', import.meta.url);
const paths = ['index.html','ecoa.css','ecoa.js','assets/88-azul.svg','assets/ecoa.svg','assets/hero-2027.png','assets/festa-radio.png','assets/aniversario-33.png','assets/trailer.png','assets/corrida-fe.png'];
const files = new Map(paths.map(p => ['/' + p, new URL(p,root)]));
files.set('/',new URL('index.html',root)); files.set('/midia-kit.pdf',kit);
const mime = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',svg:'image/svg+xml',pdf:'application/pdf'};
const server = http.createServer(async(req,res) => {
  const path = new URL(req.url,'http://localhost').pathname;
  const file = files.get(path);
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
  if(!file){res.writeHead(404).end('Não encontrado');return;}
  try {
    const data = await readFile(file);
    res.writeHead(200,{
      'Content-Type':mime[file.pathname.split('.').pop()],
      'Cache-Control':'no-store',
      'X-Robots-Tag':'noindex, nofollow',
      'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'no-referrer',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self'; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"
    }).end(req.method==='HEAD'?undefined:data);
  } catch {res.writeHead(404).end('Recurso indisponível');}
});
server.listen(Number(process.env.PORT || 8128),'127.0.0.1',() => console.log('POC Ecoa: http://127.0.0.1:'+(process.env.PORT || 8128)+'/'));
