import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { render } from '@/entry-server';
import { sweepstakeFixture } from '@/test/fixtures/sweepstake';
import { readSweepstakesBootstrap, serializeSweepstakesBootstrap } from './bootstrap';
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); document.body.innerHTML = ''; });
describe('SSR hydration', () => {
  it('hydrates the full published page from the same bootstrap without replacing HTML', async () => {
    window.history.replaceState({}, '', '/sorteio-premio-sintetico');
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {}))); vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const initial = { pages: { 'premio-sintetico': sweepstakeFixture } };
    const html = render('/sorteio-premio-sintetico', {}, initial).appHtml;
    const root = document.createElement('div'); root.innerHTML = html; document.body.append(root);
    const firstHeading = root.querySelector('h1');
    let client!: ReturnType<typeof hydrateRoot>;
    await act(async () => { client = hydrateRoot(root, <App initialSweepstakes={readSweepstakesBootstrap(serializeSweepstakesBootstrap(initial))} />); });
    expect(root.querySelector('h1')).toBe(firstHeading);
    expect(root.textContent).toContain(sweepstakeFixture.description);
    expect(errors.mock.calls.flat().join(' ')).not.toMatch(/hydration|did not match|server HTML/i);
    await act(async () => client.unmount());
  });
});
