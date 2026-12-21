import { describe, expect, it } from 'vitest';
import { render } from '@/entry-server';
import { sweepstakeFixture, sweepstakeCatalogFixture } from '@/test/fixtures/sweepstake';
describe('public SSR HTML', () => {
  it('renders complete published detail and indexable canonical metadata before effects', () => {
    const result = render('/sorteio-premio-sintetico', {}, { pages: { 'premio-sintetico': sweepstakeFixture } });
    expect(result.statusCode).toBe(200);
    expect(result.appHtml).toContain('Descrição publicada do sorteio sintético.');
    expect(result.appHtml).toContain('Prêmio ilustrativo para teste.');
    expect(result.appHtml).toContain('Regulamento sintético &lt;script&gt;');
    expect(result.appHtml).toContain('alt="Capa sintética"');
    expect(result.headHtml).toContain('Sorteio de teste sintético | Rádio 88 FM');
    expect(result.headHtml).toContain('https://www.radio88fm.com/sorteio-premio-sintetico');
    expect(result.headHtml).toContain('content="index,follow"');
    expect(result.headHtml).not.toContain('noindex');
    expect(result.headHtml).toContain('property="og:image:type" content="image/webp"');
    expect(result.headHtml).toContain('property="og:image:width" content="960"');
    expect(result.headHtml).toContain('property="og:image:height" content="540"');
    expect(result.appHtml).not.toContain('radio88-sweepstakes');
  });
  it('retains PNG 512 metadata for the logo fallback without a cover', () => {
    const result = render('/sorteio-premio-sintetico', {}, { pages: { 'premio-sintetico': { ...sweepstakeFixture, cover: null } } });
    expect(result.headHtml).toContain('property="og:image:type" content="image/png"');
    expect(result.headHtml).toContain('property="og:image:width" content="512"');
    expect(result.headHtml).toContain('property="og:image:height" content="512"');
  });
  it('renders catalog and public paths before effects without private data', () => {
    const result = render('/sorteios', {}, { catalog: sweepstakeCatalogFixture });
    expect(result.statusCode).toBe(200); expect(result.appHtml).toContain('href="/sorteio-premio-sintetico"');
    expect(result.appHtml).toContain('Sorteio de teste sintético'); expect(result.appHtml).not.toContain('cpfMasked');
  });
});
