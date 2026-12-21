import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router';
import MyPromotionEntries from './MyPromotionEntries';

const mocks = vi.hoisted(() => ({
  account: { state: 'signed_out', identityKey: null, getSessionToken: vi.fn() },
  accountEntries: vi.fn(),
  legacySession: vi.fn(),
  legacyEntries: vi.fn(),
}));

vi.mock('@/contexts/Account88Context', () => ({ useAccount88: () => mocks.account }));
vi.mock('@/services/account88', async importOriginal => {
  const actual = await importOriginal<typeof import('@/services/account88')>();
  return { ...actual, account88Enabled: true, account88Api: { ...actual.account88Api, entries: mocks.accountEntries } };
});
vi.mock('@/services/listener-account', async importOriginal => {
  const actual = await importOriginal<typeof import('@/services/listener-account')>();
  return { ...actual, listenerAccount: { ...actual.listenerAccount, session: mocks.legacySession } };
});
vi.mock('@/services/promotion', async importOriginal => {
  const actual = await importOriginal<typeof import('@/services/promotion')>();
  return { ...actual, promotionApi: { ...actual.promotionApi, entries: mocks.legacyEntries } };
});

describe('MyPromotionEntries with unified Account 88', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.account.state = 'signed_out';
    mocks.account.identityKey = null;
    mocks.legacySession.mockResolvedValue(null);
  });

  it('routes signed-out visitors to Account 88 without querying the legacy session or entries', async () => {
    render(<HelmetProvider><MemoryRouter><MyPromotionEntries /></MemoryRouter></HelmetProvider>);

    expect(await screen.findByRole('link', { name: 'Entrar na minha conta' }))
      .toHaveAttribute('href', '/minha-conta?returnTo=%2Fminhas-inscricoes');
    expect(mocks.legacySession).not.toHaveBeenCalled();
    expect(mocks.legacyEntries).not.toHaveBeenCalled();
    expect(mocks.accountEntries).not.toHaveBeenCalled();
    expect(screen.queryByText('11111111-1111-4111-8111-111111111111')).not.toBeInTheDocument();
  });
});
