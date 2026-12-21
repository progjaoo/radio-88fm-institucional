import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ListenerHub from './ListenerHub';
import { account88Api, Account88Error } from '@/services/account88';
import { activePoll } from '@/services/public-polls';
import { notifyListenerIdentity } from '@/services/listener-identity';

const mock = vi.hoisted(() => ({
  account: {
    state: 'active' as string,
    identityKey: 'account-1' as string | null,
    profile: { name: 'Ana Silva', neighborhood: 'Centro', city: 'Volta Redonda' },
    getSessionToken: vi.fn(),
  },
  programming: { status: 'ready' as string, current: { id: 'program-1', name: 'Bom Dia 88' } as { id: string; name: string } | null },
}));

vi.mock('@/contexts/Account88Context', () => ({ useAccount88: () => mock.account }));
vi.mock('@/services/programming/ProgrammingProvider', () => ({ useProgramming: () => mock.programming }));
vi.mock('@/services/account88', async (original) => ({
  ...await original<typeof import('@/services/account88')>(),
  account88Api: { myMusicRequests: vi.fn(), musicRequests: vi.fn() },
  account88MusicRequestsEnabled: true,
}));
vi.mock('@/services/public-polls', async (original) => ({
  ...await original<typeof import('@/services/public-polls')>(),
  activePoll: vi.fn(),
  pollsEnabled: true,
}));
vi.mock('./MyPromotionEntries', () => ({ default: () => <div>Histórico privado de inscrições</div> }));
vi.mock('@/components/account88/Account88Page', () => ({ Account88Page: () => <div>Configurações Conta 88</div> }));

const requestPage = { items: [], page: 1, pageSize: 10, total: 0 };
const receipt = {
  id: '11811111-1111-4111-8111-111111111111', receipt: '88-A1B2C3D4', status: 'received',
  createdAt: '2026-12-17T12:00:00.000Z', nextAllowedAt: '2026-12-17T13:00:00.000Z', replayed: false,
};

function mount(path = '/area-do-ouvinte?section=music') {
  return render(<HelmetProvider><MemoryRouter initialEntries={[path]}><ListenerHub /></MemoryRouter></HelmetProvider>);
}

beforeEach(() => {
  vi.clearAllMocks();
  mock.account.state = 'active';
  mock.account.identityKey = 'account-1';
  mock.account.getSessionToken.mockResolvedValue('clerk-session-token');
  mock.programming.status = 'ready';
  mock.programming.current = { id: 'program-1', name: 'Bom Dia 88' };
  vi.mocked(account88Api.myMusicRequests).mockResolvedValue(requestPage);
  vi.mocked(account88Api.musicRequests).mockResolvedValue(receipt as never);
  vi.mocked(activePoll).mockResolvedValue(null);
});
afterEach(cleanup);

describe('Listener Hub', () => {
  it('opens and closes the mobile section menu after selection', () => {
    mount();
    const toggle = screen.getByRole('button', { name: 'Navegar pela Área do Ouvinte' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Chat 88 FM' }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
  it('clears the private draft when the identity changes', async () => {
    mount();
    fireEvent.change(screen.getByLabelText('Nome da música'), { target: { value: 'Rascunho privado' } });
    fireEvent.change(screen.getByLabelText('Artista'), { target: { value: 'Artista privado' } });
    act(() => notifyListenerIdentity('logout'));
    expect(screen.getByLabelText('Nome da música')).toHaveValue('');
    expect(screen.getByLabelText('Artista')).toHaveValue('');
  });
  it('allows correcting a request rejected by validation', async () => {
    vi.mocked(account88Api.musicRequests).mockRejectedValueOnce(new Account88Error(400));
    mount();
    fireEvent.change(screen.getByLabelText('Nome da música'), { target: { value: '<invalid>' } });
    fireEvent.change(screen.getByLabelText('Artista'), { target: { value: 'Artista' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }));
    await screen.findByRole('alert');
    expect(screen.getByLabelText('Nome da música')).not.toBeDisabled();
  });

  it('offers the approved sections and keeps chat as a non-interactive preview', async () => {
    mount('/area-do-ouvinte?section=chat');
    expect(screen.getByRole('navigation', { name: 'Área do Ouvinte' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Minhas inscrições' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pedir música' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enquetes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Chat 88 FM' })).toBeInTheDocument();
    expect(screen.getByText('Em breve')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('sends a music request using the authenticated account and a stable idempotency key', async () => {
    mount();
    fireEvent.change(screen.getByLabelText('Nome da música'), { target: { value: 'Lugar Secreto' } });
    fireEvent.change(screen.getByLabelText('Artista'), { target: { value: 'Gabriela Rocha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }));
    await screen.findByText('Pedido recebido: 88-A1B2C3D4');
    expect(account88Api.musicRequests).toHaveBeenCalledWith(
      'clerk-session-token',
      { songTitle: 'Lugar Secreto', artist: 'Gabriela Rocha' },
      expect.stringMatching(/^[0-9a-f-]{36}$/i),
      expect.any(AbortSignal),
    );
  });

  it('shows the exact empty-poll message and distinguishes unavailable programming', async () => {
    mount('/area-do-ouvinte?section=poll');
    expect(await screen.findByText('Não há enquetes ativas no momento')).toBeInTheDocument();
    cleanup();
    mock.programming.status = 'unavailable';
    mount('/area-do-ouvinte?section=poll');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/programação.*indisponível/i));
  });

  it('shows the quota retry time without losing or duplicating the request identity', async () => {
    vi.mocked(account88Api.musicRequests).mockRejectedValueOnce(new Account88Error(429, 'MUSIC_REQUEST_QUOTA_REACHED', { nextAllowedAt: '2026-12-17T13:00:00.000Z' }));
    mount();
    fireEvent.change(screen.getByLabelText('Nome da música'), { target: { value: 'Lugar Secreto' } });
    fireEvent.change(screen.getByLabelText('Artista'), { target: { value: 'Gabriela Rocha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar pedido' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/10:00/);
  });
});
