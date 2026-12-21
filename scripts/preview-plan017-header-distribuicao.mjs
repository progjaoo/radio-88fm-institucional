import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const files = new Map([
  ['/', ['docs/design/plan017-header-distribuicao-poc.html', 'text/html; charset=utf-8']],
  ['/poc.html', ['docs/design/plan017-header-distribuicao-poc.html', 'text/html; charset=utf-8']],
  ['/assets/logo-white.svg', ['src/assets/logoheadsvg.svg', 'image/svg+xml']],
  ['/assets/logo-color.png', ['public/logo-88fm-color.png', 'image/png']],
]);
const port = Number(process.env.PORT ?? 8120);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid local preview port');

const server = http.createServer((request, response) => {
  response.setHeader('X-Robots-Tag', 'noindex,nofollow,noarchive');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  const item = files.get(request.url);
  if (!['GET', 'HEAD'].includes(request.method) || !item) {
    response.writeHead(404);
    response.end();
    return;
  }
  response.setHeader('Content-Type', item[1]);
  response.writeHead(200);
  response.end(request.method === 'HEAD' ? undefined : readFileSync(fileURLToPath(new URL(item[0], root))));
});
server.listen(port, '127.0.0.1', () => {
  console.log(`POC de header e inscrições: http://127.0.0.1:${server.address().port}/`);
});
