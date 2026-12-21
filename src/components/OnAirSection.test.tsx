import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import OnAirSection from './OnAirSection';

const mocks = vi.hoisted(() => ({
  activePoll: vi.fn(),
  programming: { enabled: true, current: { id: 'program-1', name: 'Bom Dia 88', time: '09:30 às 12:00', presenters: [], imageUrl: null }, status: 'ready' },
}));

vi.mock('@/services/public-polls', () => ({ activePoll: mocks.activePoll }));
vi.mock('@/services/programming/ProgrammingProvider', () => ({ useProgramming: () => mocks.programming }));

const poll = {
  id: 'poll-1', slug: 'pergunta-de-hoje', programId: 'program-1', programName: 'Bom Dia 88',
  question: 'Pergunta de hoje?', context: '', mode: 'message', imageUrl: null,
  identificationPolicy: 'optional', allowMessage: true, options: [],
  startsAt: '2026-12-03T11:00:00.000Z', endsAt: '2026-12-03T12:00:10.000Z',
};

describe('OnAirSection poll availability edge', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-03T12:00:00.000Z'));
    mocks.activePoll.mockReset();
    mocks.activePoll.mockResolvedValue(poll);
  });

  afterEach(() => vi.useRealTimers());

  it('removes the participation CTA at the end even if the refresh request fails', async () => {
    const { unmount } = render(<MemoryRouter><OnAirSection /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByRole('link', { name: 'PARTICIPE DO PROGRAMA' })).toBeTruthy();
    mocks.activePoll.mockRejectedValue(new Error('network unavailable'));

    await act(async () => { await vi.advanceTimersByTimeAsync(10_100); });
    expect(screen.queryByRole('link', { name: 'PARTICIPE DO PROGRAMA' })).toBeNull();
    expect(screen.getByRole('link', { name: 'OUVIR AO VIVO' })).toBeTruthy();
    unmount();
  });

  it('revalidates the active poll when Safari returns to the page', async () => {
    render(<MemoryRouter><OnAirSection /></MemoryRouter>);
    await act(async () => { await Promise.resolve(); });
    expect(mocks.activePoll).toHaveBeenCalledTimes(1);
    await act(async () => { fireEvent(window, new Event('focus')); await Promise.resolve(); });
    expect(mocks.activePoll).toHaveBeenCalledTimes(2);
  });
});
