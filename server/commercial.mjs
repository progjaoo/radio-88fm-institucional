const unavailable = { message: 'O formulário comercial ainda não está disponível. Use os contatos da rádio.' };
export async function commercialInquiryHandler(req, res, { baseUrl = process.env.COMMERCIAL_API_URL, enabled = process.env.COMMERCIAL_CAPTURE_ENABLED === 'true', appOrigin = process.env.COMMERCIAL_APP_ORIGIN, fetcher = fetch } = {}) {
  res.setHeader('Cache-Control', 'private,no-store');
  res.setHeader('X-Robots-Tag', 'noindex,nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, body = unavailable) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (req.url !== '/api/commercial/inquiries' || req.method !== 'POST') return send(404);
  if (!enabled || !baseUrl || !appOrigin) return send(503);
  let target;
  try {
    target = new URL(baseUrl);
    const origin = new URL(appOrigin);
    if (origin.origin !== appOrigin || req.headers.origin !== appOrigin || target.username || target.password || target.pathname !== '/' || target.search || target.hash || !['http:', 'https:'].includes(target.protocol)) return send(403);
  } catch { return send(503); }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return send(415);
  const key = req.headers['idempotency-key'];
  if (typeof key !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)) return send(400);
  let body;
  try {
    if (req.body !== undefined) body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    else { let bytes = 0; const chunks = []; for await (const chunk of req) { bytes += Buffer.byteLength(chunk); if (bytes > 16384) return send(413); chunks.push(Buffer.from(chunk)); } body = Buffer.concat(chunks).toString('utf8'); }
    if (Buffer.byteLength(body) > 16384) return send(413);
    JSON.parse(body);
  } catch { return send(400); }
  try {
    const response = await fetcher(new URL('/api/public/commercial/inquiries', target), { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body });
    // Return only the public receipt DTO; never proxy arbitrary backend objects or cookies.
    if (!response.ok) return send([400,409,413,429,503].includes(response.status) ? response.status : 502);
    const result = await response.json();
    if (typeof result.receipt !== 'string' || !/^88-[a-f0-9]{32}$/.test(result.receipt) || result.status !== 'received') return send(502);
    return send(response.status, { receipt: result.receipt, status: 'received' });
  } catch { return send(503); }
}
