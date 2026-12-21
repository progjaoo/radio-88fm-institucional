import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ListenerUtilityBar from './ListenerUtilityBar';
import { listenerAccount } from '@/services/listener-account';
import { notifyListenerIdentity } from '@/services/listener-identity';
vi.mock('@/services/listener-account', () => ({ listenerAccount: { summary: vi.fn(), session: vi.fn(), logout: vi.fn() } }));
const summary = { authenticated: true as const, subject: '11111111-1111-4111-8111-111111111111', displayName: 'Sintético', csrfToken: 'csrf-only-memory', expiresAt: '2026-12-01T12:00:00Z' };
async function show(path = '/') { await act(async () => { render(<MemoryRouter initialEntries={[path]}><ListenerUtilityBar /></MemoryRouter>); }); }
async function openAccount() { fireEvent.keyDown(screen.getByRole('button', { name: 'Minha conta' }), { key: 'ArrowDown' }); await screen.findByRole('menu'); }
beforeEach(() => { vi.clearAllMocks(); vi.mocked(listenerAccount.summary).mockResolvedValue(null); });
describe('header account menu', () => {
  it('requests only a minimal summary and never exposes PII or CSRF in DOM', async () => {
    vi.mocked(listenerAccount.summary).mockResolvedValue(summary); await show(); await openAccount();
    expect(listenerAccount.session).not.toHaveBeenCalled();
    expect(document.body).not.toHaveTextContent('Sintético'); expect(document.body).not.toHaveTextContent(summary.subject); expect(document.body.innerHTML).not.toContain(summary.csrfToken);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sair' })); await waitFor(() => expect(listenerAccount.logout).toHaveBeenCalledWith('csrf-only-memory'));
  });
  it('keeps public access during errors and allows retrying a failed real logout', async () => {
    vi.mocked(listenerAccount.summary).mockResolvedValue(summary); vi.mocked(listenerAccount.logout).mockImplementationOnce(async () => { notifyListenerIdentity('logout'); throw new Error(); });
    await show(); await openAccount(); fireEvent.click(screen.getByRole('menuitem', { name: 'Sair' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível sair');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar sair novamente' })); await waitFor(() => expect(listenerAccount.logout).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('button', { name: 'Minha conta' })).toBeInTheDocument();
  });
  it('does not resurrect a delayed summary after logout', async () => {
    let finish!: (value: typeof summary) => void; vi.mocked(listenerAccount.summary).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    await show(); act(() => notifyListenerIdentity('logout')); await act(async () => finish(summary)); await openAccount();
    expect(screen.queryByRole('menuitem', { name: 'Sair' })).toBeNull(); expect(screen.getByRole('menuitem', { name: 'Entrar' })).toHaveAttribute('href', '/minha-conta');
  });
  it('preserves the allowlisted login return and supports Escape with restored focus', async () => {
    await show('/sorteio-premio-real'); await openAccount();
    expect(screen.getByRole('menuitem', { name: 'Entrar' })).toHaveAttribute('href', '/minha-conta?returnTo=%2Fsorteio-premio-real');
    expect(screen.getByRole('menuitem', { name: 'Cadastre-se' })).toHaveAttribute('href', '/minha-conta?returnTo=%2Fsorteio-premio-real&tab=signup');
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Minha conta' })).toHaveFocus());
  });
});
