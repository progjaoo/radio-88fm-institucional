import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import MyPromotionEntries from './MyPromotionEntries';
import { listenerAccount } from '@/services/listener-account';
import { promotionApi, PromotionRequestError, type OwnPromotionEntries } from '@/services/promotion';
vi.mock('@/services/listener-account', () => ({ listenerAccount: { session: vi.fn() } }));
vi.mock('@/services/promotion', async importOriginal => ({ ...await importOriginal<typeof import('@/services/promotion')>(), promotionApi: { entries: vi.fn() } }));
const fixture: OwnPromotionEntries = { data: [{ receipt: '11111111-1111-4111-8111-111111111111', registrationNumber: '42', acceptedAt: '2026-11-23T12:00:00Z', ruleVersion: 1, status: 'entered', campaign: { slug: 'fixture', title: 'Minha promoção', status: 'active', startsAt: '2026-11-20T12:00:00Z', endsAt: null }, result: { status: 'ready', selectionKind: 'winner', position: 1, prize: { title: 'Kit da rádio', pickupLocation: 'Recepção', pickupAddress: 'Endereço da rádio', pickupInstructions: 'Levar documento para conferência', pickupDeadline: '2026-12-01T21:00:00Z', allowThirdParty: true }, delivery: null } }], pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 } };
function show() { return render(<HelmetProvider><MemoryRouter><MyPromotionEntries /></MemoryRouter></HelmetProvider>); }
beforeEach(() => { vi.clearAllMocks(); vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'fixture' } as never); vi.mocked(promotionApi.entries).mockResolvedValue(fixture); });
describe('private listener entries', () => {
 it('requires authentication before loading receipts and has a safe return link', async () => {
  vi.mocked(listenerAccount.session).mockResolvedValue(null); show();
  expect(await screen.findByRole('link', { name: 'Entrar na minha conta' })).toHaveAttribute('href', '/minha-conta?returnTo=%2Fminhas-inscricoes');
  expect(promotionApi.entries).not.toHaveBeenCalled();
 });
 it('shows own receipt and ready-for-pickup details, including approved third party rule', async () => {
  show(); await screen.findByText('Prêmio liberado para retirada');
  expect(screen.queryByText('Kit da rádio')).toBeNull();
  const toggle = screen.getByRole('button', { name: 'Ver retirada' }); expect(toggle).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(toggle); expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText('Kit da rádio')).toBeInTheDocument(); expect(screen.getByText(/nome e documento do contemplado/)).toBeInTheDocument();
  expect(screen.getByText('01/12/2026, 18:00 (Brasília)')).toBeInTheDocument();
  expect(screen.getByText(fixture.data[0].receipt)).toBeInTheDocument();
  expect(promotionApi.entries).toHaveBeenCalledWith(1, expect.any(AbortSignal));
 });
 it('removes private data when revalidation finds an expired session', async () => {
  show(); fireEvent.click(await screen.findByRole('button', { name: 'Ver retirada' })); await screen.findByText('Kit da rádio'); vi.mocked(listenerAccount.session).mockResolvedValue(null);
  fireEvent.focus(window); await screen.findByRole('link', { name: 'Entrar na minha conta' });
  expect(screen.queryByText('Kit da rádio')).toBeNull(); expect(screen.queryByText(fixture.data[0].receipt)).toBeNull();
 });
 it('handles API session expiry without exposing errors or stale entries', async () => {
  vi.mocked(promotionApi.entries).mockRejectedValue(new PromotionRequestError(401)); show();
  await screen.findByRole('link', { name: 'Entrar na minha conta' }); expect(screen.queryByText(fixture.data[0].receipt)).toBeNull();
 });
 it('does not show pickup details for an impeded result', async () => {
  vi.mocked(promotionApi.entries).mockResolvedValue({ ...fixture, data: [{ ...fixture.data[0], result: { ...fixture.data[0].result!, status: 'impeded' } }] }); show();
  await screen.findByText('Retirada indisponível'); fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes' })); expect(screen.queryByText('Endereço da rádio')).toBeNull();
 });
 it.each(['winner', 'alternate'] as const)('explains a delivered %s prize without implying pending verification', async selectionKind => {
  vi.mocked(promotionApi.entries).mockResolvedValue({ ...fixture, data: [{ ...fixture.data[0], result: { ...fixture.data[0].result!, status: 'delivered', selectionKind, delivery: { recipientKind: 'third_party', deliveredAt: '2026-11-23T15:00:00Z' } } }] });
  show(); await screen.findByText('Prêmio entregue'); fireEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }));
  expect(screen.getByText('A entrega deste prêmio já foi registrada pela equipe.')).toBeInTheDocument();
  expect(screen.queryByText(/A entrega depende da conferência/)).toBeNull();
  expect(screen.getByText(/por terceiro\./)).toBeInTheDocument();
  expect(screen.queryByText('Endereço da rádio')).toBeNull();
 });
 it('shows an honest empty state', async () => {
  vi.mocked(promotionApi.entries).mockResolvedValue({ data: [], pagination: { page: 1, pageSize: 10, total: 0, totalPages: 0 } }); show();
  await screen.findByText('Você ainda não tem inscrições'); expect(screen.getByRole('link', { name: 'Ver promoções' })).toBeInTheDocument();
 });
});
