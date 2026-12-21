import { z } from 'zod';
const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';
const PAGE = new RegExp(`^/sorteio-(${SLUG})$`);
const BOOTSTRAP_ID = 'radio88-sweepstakes';
const MAX_BYTES = 2_000_000;
const MAX_SITEMAP_PAGES = 20;

function apiOrigin(value) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw Error('Invalid API origin');
  return url;
}
const escapeXml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
const canonicalPath = value => typeof value === 'string' && PAGE.test(value) && value.length <= 109;
const serialize = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const slugSchema = z.string().max(100).regex(new RegExp(`^${SLUG}$`));
const pathSchema = z.string().max(109).regex(PAGE);
const mediaUrl = z.string().max(2048).url().refine(value => { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password; });
const linkSchema = z.string().max(2048).refine(value => /^\/(?!\/)/.test(value) || mediaUrl.safeParse(value).success);
const dimensions = { url: mediaUrl, width: z.number().int().positive(), height: z.number().int().positive() };
const media = z.object({ id: z.string().uuid(), ...dimensions, variants: z.array(z.object(dimensions)).max(10), altText: z.string().max(220), focalX: z.number().min(0).max(1), focalY: z.number().min(0).max(1) });
const date = z.string().datetime({ offset: true }).nullable();
const summary = z.object({ slug: slugSchema, title: z.string().max(160), summary: z.string().max(500), publicPath: pathSchema, cover: media.nullable(), startsAt: date, endsAt: date, entriesState: z.enum(['upcoming','open','paused','closed']), enrollmentEnabled: z.boolean(), winnerCount: z.number().int().min(1).max(100), alternateCount: z.number().int().min(0).max(100), ruleVersion: z.number().int().positive() });
const detailSchema = summary.extend({ winners: z.array(z.object({ name: z.string().trim().min(1).max(220), registrationNumber: z.string().regex(/^[0-9]+$/).max(30) })).max(100).default([]), description: z.string().max(12000), prizeDescription: z.string().max(4000), gallery: z.array(media).max(6), regulation: z.string().max(12000), externalRequirements: z.string().max(2000), privacyNoticeUrl: linkSchema, termsUrl: linkSchema.nullable(), enrollmentSlug: slugSchema, redirectTo: pathSchema.nullable() });
const pagination = z.object({ page: z.number().int().positive(), pageSize: z.number().int().min(1).max(50), total: z.number().int().nonnegative(), totalPages: z.number().int().nonnegative() });
const catalogSchema = z.object({ enabled: z.boolean(), items: z.array(summary).max(50), pagination });

async function publicJson(baseUrl, pathname, fetcher) {
  const response = await fetcher(new URL(pathname, apiOrigin(baseUrl)), {
    headers: { Accept: 'application/json' }, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error('Public catalog unavailable');
  const chunks = []; let size = 0;
  if (response.body) {
    const reader = response.body.getReader();
    try { for (;;) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > MAX_BYTES) { await reader.cancel(); throw Error('Public projection too large'); } chunks.push(Buffer.from(value)); } }
    finally { reader.releaseLock(); }
  }
  const text = Buffer.concat(chunks).toString('utf8');
  const payload = JSON.parse(text);
  if (!payload || typeof payload !== 'object') throw Error('Invalid public projection');
  return payload;
}

function send(res, status, body, type = 'text/html; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

export async function sweepstakeDocumentHandler(req, res, {
  baseUrl = process.env.LISTENER_ACCOUNT_API_URL,
  siteOrigin = process.env.VITE_SITE_URL || 'https://www.radio88fm.com',
  pathname = new URL(req.url || '/', 'http://localhost').pathname,
  template, render, fetcher = fetch,
} = {}) {
  const match = PAGE.exec(pathname);
  if (pathname !== '/sorteios' && !match) return false;
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return true; }
  try {
    if (typeof template !== 'string' || !template.includes('<div id="root"></div>') || !template.includes('<!--seo-head-start-->')) throw Error('Clean client template required');
    let initial;
    if (match) {
      const payload = await publicJson(baseUrl, '/api/public/sweepstakes/' + match[1], fetcher);
      if (!payload) { res.setHeader('X-Robots-Tag', 'noindex'); send(res, 404, req.method === 'HEAD' ? '' : '<!doctype html><html lang="pt-BR"><title>Sorteio indisponivel | Radio 88 FM</title><meta name="robots" content="noindex"><h1>Sorteio indisponivel</h1><a href="/sorteios">Consultar sorteios</a></html>'); return true; }
      const detail = detailSchema.parse(payload);
      if (!canonicalPath(detail.publicPath)) throw Error('Invalid canonical path');
      if (detail.redirectTo) {
        if (!canonicalPath(detail.redirectTo) || detail.redirectTo !== detail.publicPath || detail.redirectTo === pathname) throw Error('Invalid alias');
        res.writeHead(308, { Location: detail.publicPath, 'Cache-Control': 'no-store' }); res.end(); return true;
      }
      initial = { pages: { [match[1]]: detail } };
    } else {
      const catalog = catalogSchema.parse(await publicJson(baseUrl, '/api/public/sweepstakes?page=1&pageSize=12', fetcher));
      initial = { catalog };
    }
    const result = await render(pathname, {}, initial);
    if (result.statusCode !== 200) throw Error('Invalid server rendering');
    const bootstrap = `<script id="${BOOTSTRAP_ID}" type="application/json">${serialize(initial)}</script>`;
    let html = template
      .replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, () => `<!--seo-head-start-->\n${result.headHtml}\n<!--seo-head-end-->`)
      .replace('<div id="root"></div>', () => `<div id="root">${result.appHtml}</div>${bootstrap}`);
    // The application supplies route-specific metadata; never derive a host from the request.
    const canonical = escapeXml(new URL(pathname, siteOrigin).href);
    const canonicalTags = result.headHtml.match(/<link\b[^>]*>/g) || [];
    if (!canonicalTags.some(tag => /\brel="canonical"/.test(tag) && tag.includes(`href="${canonical}"`))) throw Error('Missing canonical metadata');
    send(res, 200, req.method === 'HEAD' ? '' : html);
  } catch {
    res.setHeader('X-Robots-Tag', 'noindex');
    send(res, 503, req.method === 'HEAD' ? '' : '<!doctype html><html lang="pt-BR"><title>Sorteios | Radio 88 FM</title><meta name="robots" content="noindex"><h1>Sorteios temporariamente indisponiveis</h1><p>Tente novamente em instantes.</p><a href="/">Voltar ao inicio</a></html>');
  }
  return true;
}

export async function sweepstakeSitemapHandler(req, res, {
  baseUrl = process.env.LISTENER_ACCOUNT_API_URL,
  siteOrigin = process.env.VITE_SITE_URL || 'https://www.radio88fm.com',
  baseSitemap, fetcher = fetch,
} = {}) {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
  try {
    const paths = new Set();
    for (let page = 1; page <= MAX_SITEMAP_PAGES; page++) {
      const data = await publicJson(baseUrl, `/api/public/sweepstakes?page=${page}&pageSize=50`, fetcher);
      if (!data || !Array.isArray(data.items) || !Number.isInteger(data.pagination?.totalPages) || data.pagination.totalPages < 0 || data.pagination.totalPages > MAX_SITEMAP_PAGES) throw Error('Invalid catalog pagination');
      for (const item of data.items) { if (!canonicalPath(item.publicPath)) throw Error('Invalid path'); paths.add(item.publicPath); }
      if (page >= data.pagination.totalPages) break;
    }
    if (typeof baseSitemap !== 'string' || !baseSitemap.includes('</urlset>')) throw Error('Missing base sitemap');
    const extra = [...paths].sort().map(p => `  <url><loc>${escapeXml(new URL(p, siteOrigin).href)}</loc></url>`).join('\n');
    const xml = baseSitemap.replace('</urlset>', `${extra}\n</urlset>`);
    send(res, 200, req.method === 'HEAD' ? '' : xml, 'application/xml; charset=utf-8');
  } catch { send(res, 503, req.method === 'HEAD' ? '' : 'Sitemap temporarily unavailable', 'text/plain; charset=utf-8'); }
}

export function siteSitemapIndexHandler(req, res, { siteOrigin = process.env.VITE_SITE_URL || 'https://www.radio88fm.com' } = {}) {
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return; }
  const entries = ['/sitemap-site.xml', '/sitemap-sorteios.xml'].map(p => `  <sitemap><loc>${escapeXml(new URL(p, siteOrigin).href)}</loc></sitemap>`).join('\n');
  send(res, 200, req.method === 'HEAD' ? '' : `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</sitemapindex>`, 'application/xml; charset=utf-8');
}
