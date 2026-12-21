import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import SweepstakePage from './SweepstakePage';
import { sweepstakesApi } from '@/services/sweepstakes/api';
import { promotionApi } from '@/services/promotion';
import { listenerAccount } from '@/services/listener-account';
import { sweepstakeFixture } from '@/test/fixtures/sweepstake';
import { notifyListenerIdentity } from '@/services/listener-identity';
vi.mock('@/services/sweepstakes/api', async original => ({ ...await original<typeof import('@/services/sweepstakes/api')>(), sweepstakesApi: { detail: vi.fn() } }));
vi.mock('@/services/promotion', () => ({ promotionApi: { enroll: vi.fn(), get: vi.fn() } }));
vi.mock('@/services/listener-account', () => ({ listenerAccount: { session: vi.fn() } }));
const session = { csrfToken: 'synthetic', profile: { id: 'synthetic-owner' } };
function show(path = '/sorteio-premio-sintetico') { return render(<HelmetProvider><MemoryRouter initialEntries={[path]}><Routes><Route path="/:sweepstakePath" element={<SweepstakePage />} /><Route path="/sorteio-canonico" element={<p>Destino canônico</p>} /></Routes></MemoryRouter></HelmetProvider>); }
beforeEach(() => { vi.clearAllMocks(); vi.mocked(sweepstakesApi.detail).mockResolvedValue(sweepstakeFixture); vi.mocked(listenerAccount.session).mockResolvedValue(session as never); });
describe('published root page', () => {
  it('renders structured text safely and submits operational slug with existing receipt number', async () => {
    vi.mocked(promotionApi.enroll).mockResolvedValue({ receipt: 'private-technical-id', registrationNumber: '12345678', ruleVersion: 1, acceptedAt: '2026-11-23T12:00:00Z', created: false });
    const { container } = show(); await screen.findByText(sweepstakeFixture.regulation);
    expect(container.querySelector('script')).toBeNull(); expect(screen.getByText(sweepstakeFixture.prizeDescription)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeDisabled()); fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
    await screen.findByText('Inscrição nº 12345678'); expect(promotionApi.enroll).toHaveBeenCalledWith('slug-operacional', 1, 'synthetic');
  });
  it.each(['upcoming', 'paused', 'closed'] as const)('shows published %s without enrollment controls', async entriesState => {
    vi.mocked(sweepstakesApi.detail).mockResolvedValue({ ...sweepstakeFixture, entriesState, enrollmentEnabled: false }); show();
    await screen.findByText(sweepstakeFixture.regulation); expect(screen.queryByRole('checkbox')).toBeNull(); expect(promotionApi.enroll).not.toHaveBeenCalled();
  });
  it('returns to server canonical path and rejects unrelated root paths', async () => {
    vi.mocked(sweepstakesApi.detail).mockResolvedValue({ ...sweepstakeFixture, slug: 'canonico', publicPath: '/sorteio-canonico', redirectTo: '/sorteio-canonico' });
    show(); await screen.findByText('Destino canônico'); expect(promotionApi.enroll).not.toHaveBeenCalled();
  });
  it('shows confirmed winner name and public code on the detail page', async () => {
    vi.mocked(sweepstakesApi.detail).mockResolvedValue({ ...sweepstakeFixture, entriesState: 'closed', winners: [{ name: 'Pessoa de Teste', registrationNumber: '9007199254740993' }] });
    show();
    await screen.findByRole('heading', { name: 'Resultado do sorteio' });
    expect(screen.getByText('Pessoa de Teste')).toBeInTheDocument();
    expect(screen.getByText('9007199254740993')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });
  it('does not resolve arbitrary root paths as published pages', async () => {
    show('/area-administrativa'); expect(sweepstakesApi.detail).not.toHaveBeenCalled();
  });
  it('clears acceptance and late private confirmation on logout', async () => {
    let finish!: (value: never) => void; vi.mocked(promotionApi.enroll).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    show(); await screen.findByText(sweepstakeFixture.regulation); await waitFor(() => expect(screen.getByRole('checkbox')).not.toBeDisabled());
    fireEvent.click(screen.getByRole('checkbox')); fireEvent.click(screen.getByRole('button', { name: 'Confirmar inscrição' }));
    await waitFor(() => expect(promotionApi.enroll).toHaveBeenCalled());
    notifyListenerIdentity('logout'); finish({ receipt: 'must-not-show', registrationNumber: '1', ruleVersion: 1, acceptedAt: '2026-11-23T12:00:00Z', created: true } as never);
    await screen.findByRole('link', { name: 'Entrar ou criar minha conta' }); expect(screen.queryByText('must-not-show')).toBeNull();
  });
});
