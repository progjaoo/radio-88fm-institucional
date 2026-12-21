import { sweepstakeSitemapHandler } from '../server/sweepstake-pages.mjs';
export default async function handler(req, res) {
  try {
    await sweepstakeSitemapHandler(req, res, { baseSitemap: '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>' });
  } catch { res.writeHead(503, { 'Cache-Control': 'no-store' }); res.end(); }
}
