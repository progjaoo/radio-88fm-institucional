import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cspReportOnly } from './csp-report-only.mjs';

const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));

test('production documents receive safe baseline headers without HSTS before host validation', () => {
  const global = config.headers.find((entry) => entry.source === '/(.*)');
  assert.ok(global, 'global response-header rule is present');
  const values = Object.fromEntries(global.headers.map(({ key, value }) => [key.toLowerCase(), value]));
  assert.equal(values['x-content-type-options'], 'nosniff');
  assert.equal(values['referrer-policy'], 'strict-origin-when-cross-origin');
  assert.equal(values['x-frame-options'], 'DENY');
  assert.equal(values['strict-transport-security'], undefined);
});

test('local HTTP preview keeps frame, type and referrer protections', async () => {
  const source = await readFile(new URL('../scripts/feed-preview-server.mjs', import.meta.url), 'utf8');
  assert.match(source, /X-Content-Type-Options["']\s*,\s*["']nosniff/);
  assert.match(source, /Referrer-Policy["']\s*,\s*["']strict-origin-when-cross-origin/);
  assert.match(source, /X-Frame-Options["']\s*,\s*["']DENY/);
});

test('CSP observation policy matches the preview and does not send reports externally', async () => {
  const global = config.headers.find((entry) => entry.source === '/(.*)');
  const values = Object.fromEntries(global.headers.map(({ key, value }) => [key.toLowerCase(), value]));
  assert.equal(values['content-security-policy-report-only'], cspReportOnly);
  assert.equal(values['content-security-policy'], undefined);
  assert.doesNotMatch(cspReportOnly, /(?:report-uri|report-to|\*)/);
  assert.match(cspReportOnly, /object-src 'none'/);
  const source = await readFile(new URL('../scripts/feed-preview-server.mjs', import.meta.url), 'utf8');
  assert.match(source, /setHeader\("Content-Security-Policy-Report-Only", cspReportOnly\)/);
});
