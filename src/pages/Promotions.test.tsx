import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import Promotions from './Promotions';
import { promotionApi, type PromotionCatalog } from '@/services/promotion';
vi.mock('@/services/promotion', () => ({ promotionApi: { catalog: vi.fn() } }));
const fixture: PromotionCatalog = { enabled: true, items: [{ slug: 'promocao-real', title: 'Promoção de novembro', ruleVersion: 1, winnerCount: 1, alternateCount: 0, startsAt: '2026-11-23T03:00:00Z', endsAt: '2026-11-28T23:00:00Z', enrollmentEnabled: true }], pagination: { page: 1, pageSize: 12, total: 13, totalPages: 2 } };
function show(url = '/promocoes') { return render(<HelmetProvider><MemoryRouter initialEntries={[url]}><Promotions /></MemoryRouter></HelmetProvider>); }
beforeEach(() => { vi.clearAllMocks(); });
describe('public promotion catalog', () => {
 it('lists real data, links to detail and uses URL pagination', async () => {
  vi.mocked(promotionApi.catalog).mockResolvedValue(fixture); show();
  expect(await screen.findByRole('link', { name: 'Ver promoção: Promoção de novembro' })).toHaveAttribute('href', '/promocoes/promocao-real');
  expect(screen.getByText('23/11/2026')).toBeInTheDocument(); fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));
  await vi.waitFor(() => expect(promotionApi.catalog).toHaveBeenLastCalledWith(2, expect.any(AbortSignal)));
 });
 it('does not fabricate promotions when the catalog is disabled or empty', async () => {
  vi.mocked(promotionApi.catalog).mockResolvedValue({ enabled: false, items: [], pagination: { page: 1, pageSize: 12, total: 0, totalPages: 0 } }); show();
  await screen.findByText('Nenhuma promoção disponível agora'); expect(screen.queryByText('Promoção de novembro')).toBeNull();
 });
 it('has an error state with retry', async () => {
  vi.mocked(promotionApi.catalog).mockRejectedValueOnce(new Error()).mockResolvedValue(fixture); show('/promocoes?page=invalid');
  await screen.findByRole('alert'); fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await screen.findByRole('link', { name: 'Ver promoção: Promoção de novembro' });
  expect(promotionApi.catalog).toHaveBeenLastCalledWith(1, expect.any(AbortSignal));
 });
});
