import { describe, expect, it } from 'vitest';
import { readSweepstakesBootstrap, serializeSweepstakesBootstrap, SWEEPSTAKES_BOOTSTRAP_ID } from './bootstrap';
import { sweepstakeFixture } from '@/test/fixtures/sweepstake';
describe('public sweepstakes bootstrap', () => {
  it('roundtrips text safely with single JSON escapes and excludes unknown fields', () => {
    const page = { ...sweepstakeFixture, description: '</script><script>alert(1)</script>\u2028\u2029', privateProfile: 'must not escape' };
    const source = serializeSweepstakesBootstrap({ pages: { [page.slug]: page } });
    expect(source).not.toContain('<'); expect(source).not.toContain('privateProfile');
    expect(readSweepstakesBootstrap(source).pages?.[page.slug].description).toBe(page.description);
    expect(source).toContain('\\u003c'); expect(source).not.toContain('\\\\u003c');
    expect(SWEEPSTAKES_BOOTSTRAP_ID).toBe('radio88-sweepstakes');
  });
  it('ignores invalid or oversized data', () => { expect(readSweepstakesBootstrap('{')).toEqual({}); expect(readSweepstakesBootstrap('x'.repeat(2_000_001))).toEqual({}); });
});
