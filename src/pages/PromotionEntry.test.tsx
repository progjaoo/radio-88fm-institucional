import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import PromotionEntry from './PromotionEntry';
import { promotionApi } from '@/services/promotion';
import { listenerAccount } from '@/services/listener-account';
vi.mock('@/services/promotion', () => ({ promotionApi: { get: vi.fn(), enroll: vi.fn() } }));
vi.mock('@/services/listener-account', () => ({ listenerAccount: { session: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));
const fixture = { slug: 'fixture', title: 'Fixture promotion', version: 1, regulation: '<img src=x onerror=alert(1)>', externalRequirements: 'Seguir Instagram', winnerCount: 2, alternateCount: 3, enrollmentEnabled: true, externalVerification: 'manual_by_marketing' as const };
function show() { return render(<HelmetProvider><MemoryRouter initialEntries={['/promocoes/fixture']}><Routes><Route path="/promocoes/:slug" element={<PromotionEntry />} /></Routes></MemoryRouter></HelmetProvider>); }
beforeEach(() => { vi.clearAllMocks(); vi.mocked(promotionApi.get).mockResolvedValue(fixture); vi.mocked(listenerAccount.session).mockResolvedValue(null); });
describe('promotion UI', () => {
 it('renders rules as text, requires acceptance and shows unique receipt', async () => {
  vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'csrf-fixture', profile: { id: 'listener-one' } } as never);
  vi.mocked(promotionApi.enroll).mockResolvedValue({ receipt: 'receipt-fixture', registrationNumber: '12', ruleVersion: 1, created: true, acceptedAt: '2026-11-23T10:00:00Z' });
  const { container } = show();
  await screen.findByText('<img src=x onerror=alert(1)>'); expect(container.querySelector('img')).toBeNull();
  expect(screen.getByText(/2 ganhadores e 3 suplentes/)).toBeInTheDocument();
  const button = screen.getByRole('button', { name: 'Confirmar inscrição' }); expect(button).toBeDisabled();
  fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(button); fireEvent.click(button);
  await screen.findByText('receipt-fixture'); expect(promotionApi.enroll).toHaveBeenCalledTimes(1); expect(promotionApi.enroll).toHaveBeenCalledWith('fixture', 1, 'csrf-fixture');
  await waitFor(() => expect(screen.queryByRole('checkbox')).toBeNull());
 });
 it('offers an allowlisted return after login and never auto-enrolls anonymous visitors', async () => {
  vi.mocked(listenerAccount.session).mockResolvedValue(null); show();
  const link = await screen.findByRole('link', { name: 'Entrar ou criar minha conta' });
  expect(link).toHaveAttribute('href', '/minha-conta?returnTo=%2Fpromocoes%2Ffixture');
  expect(promotionApi.enroll).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
  await screen.findByRole('alert'); expect(promotionApi.enroll).not.toHaveBeenCalled();
 });
 it('provides a retry when the promotion is unavailable', async () => {
  vi.mocked(promotionApi.get).mockRejectedValueOnce(new Error('unavailable')); show();
  await screen.findByRole('alert'); fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await screen.findByText(fixture.regulation); expect(promotionApi.get).toHaveBeenCalledTimes(2);
 });
 it('clears the receipt when another tab changes the authenticated owner', async () => {
  vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'csrf', profile: { id: 'one' } } as never);
  vi.mocked(promotionApi.enroll).mockResolvedValue({ receipt: 'private-receipt', registrationNumber: '5', ruleVersion: 1, created: true, acceptedAt: '2026-11-23T12:00:00Z' });
  show(); await screen.findByText(fixture.regulation); fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
  await screen.findByText('private-receipt');
  vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'other', profile: { id: 'two' } } as never); fireEvent.focus(window);
  await waitFor(() => expect(screen.queryByText('private-receipt')).toBeNull());
  await screen.findByRole('checkbox');
 });
 it('never restores a late enrollment response after session revalidation', async () => {
  let finish!: (receipt: never) => void;
  vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'csrf', profile: { id: 'one' } } as never);
  vi.mocked(promotionApi.enroll).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  show(); await screen.findByText(fixture.regulation); fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
  await waitFor(() => expect(promotionApi.enroll).toHaveBeenCalled());
  vi.mocked(listenerAccount.session).mockResolvedValue(null); fireEvent.focus(window);
  await screen.findByRole('link', { name: 'Entrar ou criar minha conta' });
  finish({ receipt: 'late-private-receipt', registrationNumber: '9', ruleVersion: 1, created: true, acceptedAt: '2026-11-23T12:00:00Z' } as never);
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirmando…' })).toBeNull());
  expect(screen.queryByText('late-private-receipt')).toBeNull();
 });
 it('blocks a new enrollment while account revalidation is pending and clears the old acceptance', async () => {
  vi.mocked(listenerAccount.session).mockResolvedValue({ csrfToken: 'csrf', profile: { id: 'one' } } as never);
  show(); await screen.findByText(fixture.regulation); await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeDisabled());
  fireEvent.click(screen.getByRole('checkbox'));
  let finish!: (session: null) => void;
  vi.mocked(listenerAccount.session).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  fireEvent.focus(window);
  expect(screen.getByRole('checkbox')).not.toBeChecked(); expect(screen.getByRole('checkbox')).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' })); expect(promotionApi.enroll).not.toHaveBeenCalled();
  finish(null); await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeDisabled());
 });
});
