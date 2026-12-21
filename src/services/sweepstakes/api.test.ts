import { afterEach, describe, expect, it, vi } from 'vitest';
import { sweepstakesApi } from './api';
import { sweepstakeCatalogFixture, sweepstakeFixture } from '@/test/fixtures/sweepstake';
afterEach(() => vi.unstubAllGlobals());
describe('fixed public DTO adapter', () => {
  it('requests no-store published pages without credentials and validates server paths', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(sweepstakeFixture))); vi.stubGlobal('fetch', fetcher);
    const item = await sweepstakesApi.detail('premio-sintetico'); expect(item.enrollmentSlug).toBe('slug-operacional');
    expect(fetcher).toHaveBeenCalledWith('/api/listener-account/sweepstakes/premio-sintetico', expect.objectContaining({credentials:'omit',cache:'no-store'}));
    fetcher.mockResolvedValue(new Response(JSON.stringify({ ...sweepstakeFixture, publicPath: '//evil.test/path' })));
    await expect(sweepstakesApi.detail('premio-sintetico')).rejects.toThrow();
    await expect(sweepstakesApi.detail('../session')).rejects.toThrow();
  });
  it('uses bounded state-filtered pagination and excludes unknown private fields', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ...sweepstakeCatalogFixture, privateAccount: 'never' }))); vi.stubGlobal('fetch', fetcher);
    expect(await sweepstakesApi.catalog(2,'closed')).not.toHaveProperty('privateAccount');
    expect(fetcher.mock.calls[0][0]).toBe('/api/listener-account/sweepstakes?page=2&pageSize=12&state=closed');
    await expect(sweepstakesApi.catalog(0)).rejects.toThrow();
  });
});
