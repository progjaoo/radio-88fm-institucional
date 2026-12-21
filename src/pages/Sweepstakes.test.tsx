import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import Sweepstakes from './Sweepstakes';
import { sweepstakesApi } from '@/services/sweepstakes/api';
import { sweepstakeCatalogFixture } from '@/test/fixtures/sweepstake';
vi.mock('@/services/sweepstakes/api', async original => ({ ...await original<typeof import('@/services/sweepstakes/api')>(), sweepstakesApi: { catalog: vi.fn() } }));
beforeEach(() => { vi.clearAllMocks(); vi.mocked(sweepstakesApi.catalog).mockResolvedValue(sweepstakeCatalogFixture); });
function show() { return render(<HelmetProvider><MemoryRouter><Sweepstakes /></MemoryRouter></HelmetProvider>); }
describe('published sweepstakes catalog', () => {
  it('uses server publicPath, structured cover and server-filtered states', async () => {
    show(); expect(await screen.findByRole('link', { name: /Ver sorteio:/ })).toHaveAttribute('href', '/sorteio-premio-sintetico');
    expect(screen.getByAltText('Capa sintética')).toHaveStyle({ objectPosition: '25% 75%' });
    fireEvent.click(screen.getByRole('button', { name: 'Encerrados' }));
    await vi.waitFor(() => expect(sweepstakesApi.catalog).toHaveBeenLastCalledWith(1, 'closed', expect.any(AbortSignal)));
  });
  it('provides empty and retry states without mock content', async () => {
    vi.mocked(sweepstakesApi.catalog).mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ ...sweepstakeCatalogFixture, items: [] });
    show(); await screen.findByRole('alert'); fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await screen.findByText('Nenhum sorteio disponível agora'); expect(screen.queryByText('Sorteio de teste sintético')).toBeNull();
  });
});

describe('responsive catalog pagination', () => {
  let width = 1440;
  let listeners: Set<() => void>;
  beforeEach(() => {
    width = 1440; listeners = new Set();
    vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
      get matches() { return query.includes('1100') ? width >= 1100 : query.includes('768') ? width >= 768 : false; },
      media: query, onchange: null, addListener() {}, removeListener() {}, dispatchEvent: () => true,
      addEventListener: (_type: string, callback: () => void) => listeners.add(callback),
      removeEventListener: (_type: string, callback: () => void) => listeners.delete(callback),
    }) as unknown as MediaQueryList);
    vi.mocked(sweepstakesApi.catalog).mockImplementation(async page => ({ ...sweepstakeCatalogFixture,
      items: Array.from({ length: page === 1 ? 12 : 2 }, (_, index) => ({ ...sweepstakeCatalogFixture.items[0], slug: `item-${(page - 1) * 12 + index}`, title: `Sorteio ${(page - 1) * 12 + index}`, publicPath: `/sorteio-item-${(page - 1) * 12 + index}` })),
      pagination: { page, pageSize: 12, total: 14, totalPages: 2 },
    }));
  });
  afterEach(() => vi.restoreAllMocks());
  it('shows six per page and fetches the next API batch only at its boundary', async () => {
    show(); await screen.findByRole('heading', { name: 'Sorteio 0' });
    expect(screen.getAllByRole('article')).toHaveLength(6);
    fireEvent.click(screen.getByRole('button', { name: 'Página 2' }));
    expect(screen.getByRole('heading', { name: 'Sorteio 6' })).toBeInTheDocument();
    expect(sweepstakesApi.catalog).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Página 3' }));
    await screen.findByRole('heading', { name: 'Sorteio 12' });
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(sweepstakesApi.catalog).toHaveBeenLastCalledWith(2, undefined, expect.any(AbortSignal));
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Sorteios da 88' })).toHaveFocus();
  });
  it('keeps the focused record on resize and exposes carousel controls', async () => {
    show(); await screen.findByRole('heading', { name: 'Sorteio 0' });
    const selected = screen.getByRole('link', { name: 'Ver sorteio: Sorteio 3' }); selected.focus();
    await act(async () => { width = 390; listeners.forEach(callback => callback()); });
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(selected).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Sorteio anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próximo sorteio' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Lista de sorteios' })).toBeInTheDocument();
  });
});
