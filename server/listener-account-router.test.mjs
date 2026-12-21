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
