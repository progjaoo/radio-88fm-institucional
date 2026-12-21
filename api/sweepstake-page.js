import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { sweepstakeDocumentHandler } from '../server/sweepstake-pages.mjs';

export default async function handler(req, res) {
  const slug = req.query?.slug;
  if (slug !== undefined && (typeof slug !== 'string' || slug.length > 100 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
    res.statusCode = 404; res.end(); return;
  }
  try {
    const root = path.resolve('dist');
    const { render } = await import(pathToFileURL(path.join(root, 'server/entry-server.js')).href);
    const template = await fs.readFile(path.join(root, 'ssr-template.html'), 'utf8');
    await sweepstakeDocumentHandler(req, res, { pathname: slug ? '/sorteio-' + slug : '/sorteios', render, template });
  } catch { res.writeHead(503, { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }); res.end('Sorteios temporariamente indisponiveis.'); }
}
