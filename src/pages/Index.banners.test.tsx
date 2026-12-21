import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useInstitutionalBanners } from "@/hooks/useInstitutionalBanners";
import type { PublicInstitutionalBanner } from "@/services/institutional-banners/types";
import Index from "./Index";

const { heroApi, carouselRef } = vi.hoisted(() => ({
  carouselRef: vi.fn(),
  heroApi: {
    canScrollPrev: vi.fn(() => true),
    canScrollNext: vi.fn(() => true),
    selectedScrollSnap: vi.fn(() => 0),
    scrollPrev: vi.fn(),
    scrollNext: vi.fn(),
    scrollTo: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [carouselRef, heroApi]),
}));
vi.mock("embla-carousel-autoplay", () => ({ default: vi.fn(() => ({ name: "autoplay", play: vi.fn(), stop: vi.fn() })) }));
vi.mock("@/hooks/usePrefersReducedMotion", () => ({ usePrefersReducedMotion: vi.fn(() => false) }));
vi.mock("@/hooks/useInstitutionalBanners", () => ({
  useInstitutionalBanners: vi.fn(),
}));
vi.mock("@/hooks/useYoutubeContent", () => ({
  useYoutubeContent: () => ({ videos: [], shorts: [], loading: false, error: null }),
}));
vi.mock("@/hooks/useListenerRegistration", () => ({
  useListenerRegistration: () => ({ requestOpen: vi.fn() }),
}));
vi.mock("@/components/LocutorCard", () => ({ default: () => null }));
vi.mock("@/components/YoutubeSection", () => ({ default: () => null }));
vi.mock("@/services/analytics/analytics", () => ({ Analytics: { track: vi.fn() } }));

function banner(order: number): PublicInstitutionalBanner {
  return {
    id: `banner-${order}`,
    title: `Banner ${order}`,
    altText: `Banner publicado ${order}`,
    imageUrl: `https://media.example/banner-${order}.webp`,
    actionType: "none",
    destinationUrl: null,
    openInNewTab: false,
    order,
  };
}

function renderHero(banners: PublicInstitutionalBanner[] = [], failed = false) {
  vi.mocked(useInstitutionalBanners).mockReturnValue({ banners, loading: false, failed });
  render(<MemoryRouter><Index /></MemoryRouter>);
  return screen.getByRole("region", { name: "Carrossel principal da Rádio 88 FM" });
}

describe("Index - banners gerenciados", () => {
  it('uses the server publicPath for sweepstake banners without opening a legacy modal', () => {
    const hero = renderHero([{ ...banner(1), actionType: 'sweepstake_page', publicPath: '/sorteio-premio-sintetico', scrollToEntry: true }]);
    expect(within(hero).getByRole('link', { name: 'Banner 1' })).toHaveAttribute('href', '/sorteio-premio-sintetico#inscricao');
    expect(within(hero).queryByRole('button', { name: /abrir cadastro/ })).toBeNull();
  });

  it('does not turn an invalid sweepstake destination into an external link or modal', () => {
    const hero = renderHero([{ ...banner(1), actionType: 'sweepstake_page', publicPath: '//evil.test', destinationUrl: 'https://evil.test' }]);
    expect(within(hero).queryByRole('link', { name: 'Banner 1' })).toBeNull();
  });
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(usePrefersReducedMotion).mockReturnValue(false);
    heroApi.canScrollNext.mockReturnValue(true);
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("mantem apenas o banner branco centralizado e estatico sem publicacoes", () => {
    const hero = renderHero();
    const slides = within(hero).getAllByRole("group");

    expect(slides).toHaveLength(1);
    expect(slides[0]).toHaveClass("basis-full", "pl-0");
    expect(slides[0]).toHaveTextContent("A RÁDIO QUE TOCA");
    expect(within(hero).queryByRole("button", { name: "Mostrar próximo banner" })).toBeNull();
    expect(vi.mocked(useEmblaCarousel).mock.lastCall?.[0]).toMatchObject({
      loop: false,
      startIndex: 0,
    });

    act(() => vi.advanceTimersByTime(12_000));
    expect(heroApi.scrollNext).not.toHaveBeenCalled();
  });

  it("mantem o branco como primeiro slide e acrescenta banners da gestao", () => {
    const hero = renderHero([banner(1), banner(2)]);
    const slides = within(hero).getAllByRole("group");

    expect(slides).toHaveLength(3);
    expect(slides[0]).toHaveTextContent("A RÁDIO QUE TOCA");
    expect(within(slides[1]).getByRole("img", { name: "Banner publicado 1" }))
      .toHaveAttribute("src", "https://media.example/banner-1.webp");
    expect(within(slides[2]).getByRole("img", { name: "Banner publicado 2" }))
      .toHaveAttribute("src", "https://media.example/banner-2.webp");
    expect(vi.mocked(useEmblaCarousel).mock.lastCall?.[0]).toMatchObject({
      containScroll: false,
      loop: true,
      startIndex: 0,
    });
  });

  it("permite setas e arraste por mouse ou toque", () => {
    const hero = renderHero([banner(1)]);
    expect(hero).toHaveClass("z-20");
    expect(vi.mocked(useEmblaCarousel).mock.lastCall?.[0]).toMatchObject({ watchDrag: true });

    fireEvent.click(within(hero).getByRole("button", { name: "Mostrar próximo banner" }));
    fireEvent.click(within(hero).getByRole("button", { name: "Mostrar banner anterior" }));

    expect(heroApi.scrollNext).toHaveBeenCalledTimes(1);
    expect(heroApi.scrollPrev).toHaveBeenCalledTimes(1);
  });

  it("nao inicia autoplay nem movimenta o banner por tempo ou hover", () => {
    const hero = renderHero([banner(1)]);
    expect(Autoplay).not.toHaveBeenCalled();
    fireEvent.mouseEnter(hero);
    act(() => vi.advanceTimersByTime(30000));
    expect(heroApi.scrollNext).not.toHaveBeenCalled();
    expect(within(hero).queryByRole("button", { name: "Pausar rotação dos banners" })).toBeNull();
  });

  it("mantem autoplay desativado com movimento reduzido", () => {
    vi.mocked(usePrefersReducedMotion).mockReturnValue(true);
    const hero = renderHero([banner(1)]);
    expect(Autoplay).not.toHaveBeenCalled();
    expect(within(hero).queryByRole("button", { name: "Pausar rotação dos banners" })).toBeNull();
  });

  it("mantem a programacao apos a abertura e preenche a arte do banner", () => {
    const hero = renderHero([banner(1)]);
    expect(within(hero).getByRole("img", { name: "Banner publicado 1" })).toHaveClass("object-contain", "lg:object-cover", "h-full", "w-full");
    const section = screen.getByRole("region", { name: "Programação da Rádio 88 FM" });
    expect(document.querySelector('.home-opening')!.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("nao restaura banners locais antigos quando a API falha", () => {
    const hero = renderHero([], true);

    expect(within(hero).getAllByRole("group")).toHaveLength(1);
    expect(hero).toHaveTextContent("A RÁDIO QUE TOCA");
    expect(within(hero).queryByRole("button", { name: "Mostrar próximo banner" })).toBeNull();
    expect(hero.querySelector('img[src*="banner001"], img[src*="banner002"]')).toBeNull();
  });

  it("abre no principal, mostra o branco em seguida e preserva os demais banners", () => {
    const hero = renderHero([
      { ...banner(2), isPrimary: true },
      banner(1),
      banner(3),
    ]);
    const slides = within(hero).getAllByRole("group");

    expect(slides).toHaveLength(4);
    expect(within(slides[0]).getByRole("img", { name: "Banner publicado 2" }))
      .toHaveAttribute("loading", "eager");
    expect(slides[1]).toHaveTextContent("A RÁDIO QUE TOCA");
    expect(within(slides[2]).getByRole("img", { name: "Banner publicado 1" })).toBeInTheDocument();
    expect(within(slides[3]).getByRole("img", { name: "Banner publicado 3" })).toBeInTheDocument();
    expect(within(hero).getByRole("button", { name: "Mostrar próximo banner" })).toBeInTheDocument();
  });

  it("restaura o branco se a imagem principal falhar", () => {
    const hero = renderHero([{ ...banner(1), isPrimary: true }, banner(2)]);
    fireEvent.error(within(hero).getByRole("img", { name: "Banner publicado 1" }));
    const current = screen.getByRole("region", { name: "Carrossel principal da Rádio 88 FM" });
    expect(current).toHaveTextContent("A RÁDIO QUE TOCA");
    expect(within(current).queryByRole("img", { name: "Banner publicado 1" })).toBeNull();
    expect(within(current).getByRole("img", { name: "Banner publicado 2" })).toBeInTheDocument();
  });

  it("reseta a selecao quando o destaque muda sem mudar a quantidade de slides", () => {
    vi.mocked(useInstitutionalBanners).mockReturnValue({ banners: [{ ...banner(1), isPrimary: true }, banner(2)], loading: false, failed: false });
    const view = render(<MemoryRouter><Index /></MemoryRouter>);
    heroApi.scrollTo.mockClear();
    vi.mocked(useInstitutionalBanners).mockReturnValue({ banners: [banner(1), { ...banner(2), isPrimary: true }], loading: false, failed: false });
    view.rerender(<MemoryRouter><Index /></MemoryRouter>);
    expect(heroApi.scrollTo).toHaveBeenCalledWith(0, true);
    const hero = screen.getByRole("region", { name: "Carrossel principal da Rádio 88 FM" });
    expect(within(within(hero).getAllByRole("group")[0]).getByRole("img")).toHaveAttribute("src", "https://media.example/banner-2.webp");
  });

  it("aguarda a configuracao sem exibir o branco enquanto carrega", () => {
    vi.mocked(useInstitutionalBanners).mockReturnValue({ banners: [], loading: true, failed: false });
    render(<MemoryRouter><Index /></MemoryRouter>);
    expect(screen.getByRole("status", { name: "Carregando banners" })).toBeInTheDocument();
    expect(screen.queryByText("A RÁDIO QUE TOCA")).toBeNull();
    act(() => vi.advanceTimersByTime(12_000));
    expect(heroApi.scrollNext).not.toHaveBeenCalled();
  });
});
