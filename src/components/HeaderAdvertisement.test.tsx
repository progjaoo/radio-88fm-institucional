import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HeaderAdvertisement, { AdvertisementPreference } from './HeaderAdvertisement';
import { headerAdvertisements, isLocalHeaderAdvertisementUrl, safeAdvertisementUrl, type HeaderAdvertisement as Advertisement } from '@/services/advertising/config';

// Synthetic URLs belong only to unit tests, never the public configuration.
const items: Advertisement[] = [
  { id: '4d96ee86-09ef-46e9-8441-d97ed40eb880', contentType: 'image', order: 1, startsAt: '2026-12-15T11:00:00.000Z', endsAt: null, desktop: { imageUrl: '/test-first-desktop.webp', altText: 'Primeira arte de teste', backgroundColor: '#123456' }, mobile: { imageUrl: '/test-first-mobile.webp', altText: 'Primeira arte de teste', backgroundColor: '#123456' } },
  { id: '0c180d9c-6fb2-45c4-9509-4931d89f25c1', contentType: 'image', order: 2, startsAt: '2026-12-15T11:00:00.000Z', endsAt: null, desktop: { imageUrl: '/test-second-desktop.webp', altText: 'Segunda arte de teste', backgroundColor: '#abcdef' }, mobile: { imageUrl: '/test-second-mobile.webp', altText: 'Segunda arte de teste', backgroundColor: '#abcdef' } },
];
let intersect: IntersectionObserverCallback;
let disconnect: ReturnType<typeof vi.fn>;
let reduced = false;
let mobile = false;
beforeEach(() => {
  vi.useFakeTimers(); vi.stubEnv("DEV", false); reduced = false; mobile = false; localStorage.clear();
  Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduced-motion') ? reduced : query.includes('max-width') ? mobile : false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  disconnect = vi.fn();
  vi.stubGlobal('IntersectionObserver', class { constructor(callback: IntersectionObserverCallback) { intersect = callback; } observe() {} disconnect = disconnect; });
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const advance = () => act(() => vi.advanceTimersByTime(6000));
describe('configured header advertisements', () => {
  it('reserves the strip in local development without images', () => {
    vi.stubEnv('DEV', true);
    render(<HeaderAdvertisement items={[]} />);
    expect(screen.getByRole('complementary')).toHaveTextContent('Espaço reservado para anúncios');
    expect(screen.queryByRole('img')).toBeNull();
  });
  it('ships empty, rejects unsafe assets and reserves no empty strip', () => {
    expect(headerAdvertisements).toEqual([]);
    const { container } = render(<HeaderAdvertisement items={[]} />); expect(container).toBeEmptyDOMElement();
    expect(safeAdvertisementUrl('javascript:alert(1)')).toBe(false); expect(safeAdvertisementUrl('//other.test/x')).toBe(false); expect(safeAdvertisementUrl('/\\other.test/x')).toBe(false);
    expect(safeAdvertisementUrl('https://user:pass@other.test/x')).toBe(false);
    expect(safeAdvertisementUrl('/approved.webp')).toBe(true);
    const local = "http://127.0.0.1:3012/api/public/header-advertisement-media/6e58e90f-5f5a-43a5-a10a-5088b86557a1/desktop";
    expect(isLocalHeaderAdvertisementUrl(local, "localhost")).toBe(true);
    expect(isLocalHeaderAdvertisementUrl(local, "radio88.com.br")).toBe(false);
    expect(isLocalHeaderAdvertisementUrl(local + "?x=1", "localhost")).toBe(false);
  });
  it('rotates after six seconds plus the default transition with matching background and responsive artwork, no controls', () => {
    render(<HeaderAdvertisement items={items} />);
    expect(screen.getByRole('complementary')).toHaveStyle({ backgroundColor: '#123456' });
    expect(screen.getByRole('img')).toHaveAttribute('width', '2400'); expect(document.querySelector('source')).toHaveAttribute('width', '780');
    expect(screen.queryByRole('button')).toBeNull();
    act(() => vi.advanceTimersByTime(6299)); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    act(() => vi.advanceTimersByTime(1)); expect(screen.getByRole('img')).toHaveAttribute('alt', items[1].contentType === 'image' ? items[1].desktop.altText : '');
    expect(screen.getByRole('complementary')).toHaveStyle({ backgroundColor: '#abcdef' });
  });
  it('renders native text responsively with controlled tokens and no link target', () => {
    const textAd: Advertisement = { id: 'e3b822e3-c483-49a8-94ac-901259022928', contentType: 'text', order: 1, startsAt: '2026-12-15T11:00:00.000Z', endsAt: null, desktopText: 'Acompanhe a programação da 88 FM', mobileText: 'Ouça a 88 FM', backgroundToken: 'radio-yellow', foregroundToken: 'neutral-dark', fontToken: 'display' };
    mobile = true;
    render(<HeaderAdvertisement items={[textAd]} />);
    expect(screen.getByRole('complementary')).toHaveStyle({ backgroundColor: 'rgb(255, 195, 0)' });
    expect(screen.getByText('Ouça a 88 FM')).toHaveStyle({ color: 'rgb(20, 20, 20)', fontFamily: 'Montserrat, sans-serif' });
    expect(screen.queryByRole('link')).toBeNull();
  });
  it('pauses for hover, hidden document, open menus and offscreen intersection', () => {
    const { rerender, unmount } = render(<HeaderAdvertisement items={items} />);
    fireEvent.pointerEnter(screen.getByRole('complementary')); advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    fireEvent.pointerLeave(screen.getByRole('complementary'));
    act(() => intersect([{ isIntersecting: false }] as IntersectionObserverEntry[], {} as IntersectionObserver)); advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    act(() => intersect([{ isIntersecting: true }] as IntersectionObserverEntry[], {} as IntersectionObserver));
    rerender(<HeaderAdvertisement items={items} suspended />); advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    rerender(<HeaderAdvertisement items={items} />);
    Object.defineProperty(document, 'hidden', { configurable: true, value: true }); fireEvent(document, new Event('visibilitychange')); advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    unmount(); expect(disconnect).toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
  it('honors reduced motion and persistent preference outside the strip', () => {
    reduced = true;
    const { rerender } = render(<><HeaderAdvertisement items={items} /><AdvertisementPreference /></>);
    advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
    expect(screen.getByRole('complementary')).not.toContainElement(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('checkbox')); expect(localStorage.getItem('radio88:static-header-ad:v1')).toBe('true');
    reduced = false; rerender(<><HeaderAdvertisement key="remount" items={items} /><AdvertisementPreference /></>);
    advance(); expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
  });
  it('skips failed images and collapses the strip when none remain', () => {
    const { container } = render(<HeaderAdvertisement items={items} />);
    fireEvent.error(screen.getByRole('img')); expect(screen.getByRole('img')).toHaveAttribute('alt', items[1].contentType === 'image' ? items[1].desktop.altText : '');
    fireEvent.error(screen.getByRole('img')); expect(container).toBeEmptyDOMElement(); act(() => vi.runOnlyPendingTimers()); expect(vi.getTimerCount()).toBe(0);
  });
  it('renders deterministic initial artwork on the server without reading preferences', () => {
    localStorage.setItem('radio88:static-header-ad:v1', 'true');
    const html = renderToString(<HeaderAdvertisement items={items} />);
    expect(html).toContain(items[0].contentType === 'image' ? items[0].desktop.imageUrl : ''); expect(html).not.toContain(items[1].contentType === 'image' ? items[1].desktop.imageUrl : '');
  });
});

it('uses each advertisement’s hold and transition durations', () => {
  const timed = [
    { ...items[0], displayDurationMs: 2000, transitionDurationMs: 250 },
    { ...items[1], displayDurationMs: 9000, transitionDurationMs: 0 },
  ];
  const { container } = render(<HeaderAdvertisement items={timed} />);
  expect(container.querySelector('.header-advertisement-content')).toHaveStyle({ animationDuration: '250ms' });
  act(() => vi.advanceTimersByTime(2249));
  expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole('img')).toHaveAttribute('alt', items[1].contentType === 'image' ? items[1].desktop.altText : '');
  act(() => vi.advanceTimersByTime(8999));
  expect(screen.getByRole('img')).toHaveAttribute('alt', items[1].contentType === 'image' ? items[1].desktop.altText : '');
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole('img')).toHaveAttribute('alt', items[0].contentType === 'image' ? items[0].desktop.altText : '');
});
