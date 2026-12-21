import { useEffect, useRef, useState } from 'react';
import { type HeaderAdvertisement as Advertisement, safeAdvertisementUrl, showDevelopmentAdvertisementPlaceholder } from '@/services/advertising/config';
import { useStaticAdvertisement } from '@/services/advertising/preference';

const tokenColors = { 'radio-blue': '#1360E8', 'radio-yellow': '#FFC300', 'neutral-dark': '#141414', 'neutral-light': '#FFFFFF' } as const;

function isUsable(ad: Advertisement) {
  if (ad.contentType === 'text') return ad.desktopText.trim().length > 0;
  return ad.desktop.altText.trim().length > 0 && ad.mobile.altText.trim().length > 0 &&
    safeAdvertisementUrl(ad.desktop.imageUrl) && safeAdvertisementUrl(ad.mobile.imageUrl) &&
    /^#[\da-f]{6}$/i.test(ad.desktop.backgroundColor) && /^#[\da-f]{6}$/i.test(ad.mobile.backgroundColor);
}

function itemKey(ad: Advertisement) {
  return ad.contentType === 'image' ? `${ad.id}:${ad.desktop.imageUrl}:${ad.mobile.imageUrl}` : ad.id;
}

export default function HeaderAdvertisement({ items, suspended = false }: { items: readonly Advertisement[]; suspended?: boolean }) {
  const ads = items.filter(isUsable);
  const [index, setIndex] = useState(0);
  const [fixed] = useStaticAdvertisement();
  const [reduced, setReduced] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [inViewport, setInViewport] = useState(true);
  const [mobile, setMobile] = useState(false);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const strip = useRef<HTMLElement>(null);
  const available = ads.filter(ad => !failed.has(itemKey(ad)));
  const count = available.length;
  const ad = count ? available[index % count] : undefined;
  // Older snapshots use the same timing defaults as the editor.
  const displayDuration = ad?.displayDurationMs ?? 6000;
  const transitionDuration = ad?.transitionDurationMs ?? 300;

  useEffect(() => {
    const element = strip.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => setInViewport(entries[0]?.isIntersecting ?? false));
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);
  useEffect(() => {
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const viewport = window.matchMedia?.('(max-width: 1023px)');
    const updateMotion = () => setReduced(motion?.matches ?? false);
    const updateViewport = () => setMobile(viewport?.matches ?? false);
    const visibility = () => setHidden(document.hidden);
    updateMotion(); updateViewport(); visibility();
    motion?.addEventListener('change', updateMotion);
    viewport?.addEventListener('change', updateViewport);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      motion?.removeEventListener('change', updateMotion);
      viewport?.removeEventListener('change', updateViewport);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    if (count < 2 || fixed || reduced || hidden || interacting || suspended || !inViewport) return;
    const timer = window.setTimeout(() => setIndex(value => (value + 1) % count), displayDuration + transitionDuration);
    return () => window.clearTimeout(timer);
  }, [count, ad?.id, displayDuration, transitionDuration, fixed, reduced, hidden, interacting, suspended, inViewport]);
  if (!ad) return showDevelopmentAdvertisementPlaceholder() ? <aside className="header-advertisement header-advertisement-placeholder" aria-label="Espaço reservado para anúncios em desenvolvimento"><span>Espaço reservado para anúncios</span></aside> : null;
  const fail = () => setFailed(previous => new Set(previous).add(itemKey(ad)));
  let content: React.ReactNode;
  let backgroundColor: string;
  if (ad.contentType === 'image') {
    const variant = mobile ? ad.mobile : ad.desktop;
    backgroundColor = variant.backgroundColor;
    content = <picture><source media="(max-width: 1023px)" srcSet={ad.mobile.imageUrl} width={780} height={96} /><img src={ad.desktop.imageUrl} alt={variant.altText} width={2400} height={96} onError={fail} /></picture>;
  } else {
    const text = mobile && ad.mobileText ? ad.mobileText : ad.desktopText;
    backgroundColor = tokenColors[ad.backgroundToken];
    const color = tokenColors[ad.foregroundToken];
    content = <span className="header-advertisement-text" style={{ color, fontFamily: ad.fontToken === 'display' ? 'Montserrat, sans-serif' : 'Archivo, sans-serif' }}>{text}</span>;
  }
  return <aside ref={strip} className="header-advertisement" aria-label="Publicidade" style={{ backgroundColor, transitionDuration: `${fixed || reduced ? 0 : transitionDuration}ms` }} onPointerEnter={() => setInteracting(true)} onPointerLeave={() => setInteracting(strip.current?.contains(document.activeElement) ?? false)} onFocus={() => setInteracting(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
    <div key={itemKey(ad)} className="header-advertisement-content" style={{ animationDuration: `${fixed || reduced ? 0 : transitionDuration}ms` }}>{content}</div>
  </aside>;
}

export function AdvertisementPreference() {
  const [fixed, setFixed] = useStaticAdvertisement();
  return <details className="advertisement-preference"><summary>Preferências de acessibilidade</summary><label><input type="checkbox" checked={fixed} onChange={event => setFixed(event.target.checked)} />Manter um anúncio fixo, sem alternância automática</label><p>A preferência é salva neste navegador. Movimento reduzido também desativa a alternância.</p></details>;
}
