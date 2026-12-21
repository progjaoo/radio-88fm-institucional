import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createListenerAccountRouter } from './listener-account-router.mjs';

for (const path of ['/api/listener-account/account88/me', '/api/listener-account/account88/music-requests?page=2']) {
  test(`routes unified identity without altering ${path}`, async () => {
    const req = { url: path, method: 'GET' }, res = {};
    const route = createListenerAccountRouter({ account88: (request, response) => {
      assert.equal(request, req); assert.equal(response, res); return 'unified';
    }, legacy: () => assert.fail('Identity must not use legacy auth') });
    assert.equal(await route(req, res), 'unified');
  });
}
for (const path of ['/api/listener-account/login', '/api/listener-account/promotions', '/api/listener-account/promotions/kit/entries', '/api/listener-account/sweepstakes', '/api/listener-account/sweepstakes/kit', '/api/listener-account/account88-other']) {
  test(`preserves legacy validation for ${path}`, async () => {
    const req = { url: path }, res = {};
    const route = createListenerAccountRouter({ legacy: (request, response) => {
      assert.equal(request, req); assert.equal(response, res); return 'validated-by-legacy';
    }, account88: () => assert.fail('Do not widen identity prefix') });
    assert.equal(await route(req, res), 'validated-by-legacy');
  });
}
test('normalizes only the exact Vercel catch-all path parameter and restores the incoming URL', async () => {
  for (const key of ['path','...path']) {
    const original = `/api/listener-account/sweepstakes?${encodeURIComponent(key)}=sweepstakes&page=2`;
    const req = { url: original, method: 'GET' }, res = {};
    const route = createListenerAccountRouter({ legacy: async request => {
      assert.equal(request, req);
      assert.equal(request.url, '/api/listener-account/sweepstakes?page=2');
      return 'normalized';
    }, account88: () => assert.fail('Wrong handler') });
    assert.equal(await route(req, res), 'normalized');
    assert.equal(req.url, original);
  }
});
test('does not normalize a mismatched or duplicated catch-all parameter', async () => {
  for (const path of ['/api/listener-account/sweepstakes?path=other', '/api/listener-account/sweepstakes?path=sweepstakes&path=sweepstakes']) {
    const req = { url: path, method: 'GET' }, res = {};
    const route = createListenerAccountRouter({ legacy: request => {
      assert.equal(request.url, path);
      return 'unchanged';
    }, account88: () => assert.fail('Wrong handler') });
    assert.equal(await route(req, res), 'unchanged');
  }
});
test('normalizes the catch-all parameter for unified Account 88 routes too', async () => {
  const req = { url: '/api/listener-account/account88/me?path=account88%2Fme', method: 'GET' }, res = {};
  const route = createListenerAccountRouter({ account88: request => {
    assert.equal(request.url, '/api/listener-account/account88/me');
    return 'unified';
  }, legacy: () => assert.fail('Identity must not use legacy auth') });
  assert.equal(await route(req, res), 'unified');
});
