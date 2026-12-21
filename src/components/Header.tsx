import { useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, Video, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import logoHeaderColor from '@/assets/logoheadsvgcolor.svg';
import logoHeaderwhite from '@/assets/logoheadsvg.svg';
import { Analytics } from '@/services/analytics/analytics';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useHeaderAdvertisements } from '@/hooks/useHeaderAdvertisements';
import { DesktopContentsMenu, MobileContentsMenu } from './ContentNavigation';
import ListenerUtilityBar from './ListenerUtilityBar';
import HeaderAdvertisement from './HeaderAdvertisement';
import './header.css';
import { commercialEntryUrl } from '@/services/commercial/contracts';

const navItems = [
  { label: 'INÍCIO', path: '/' },
  { label: 'NOSSA RÁDIO', path: '/nossa-radio' },
  { label: 'CONTEÚDOS', path: '/conteudos' },
  { label: 'FEED', path: '/feed' },
  { label: 'PROMOÇÕES', path: '/promocoes' },
  { label: 'EQUIPE', path: '/equipe' },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigationClose = useRef(false);
  const location = useLocation();
  const { items: headerAdvertisements } = useHeaderAdvertisements();
  const visibleNavItems = navItems.filter(item => item.path !== '/' || location.pathname !== '/');
  const shouldReduceMotion = usePrefersReducedMotion();

  const scrollToTop = () => window.scrollTo({ top: 0, left: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  function closeForNavigation() { navigationClose.current = true; setMenuOpen(false); }
  function handleInternalNavigation(event: ReactMouseEvent<HTMLAnchorElement>, path: string, destination: string, closeMenu = false) {
    Analytics.track('menu_navigation', { destination });
    if (closeMenu) closeForNavigation();
    if (location.pathname === path) { event.preventDefault(); scrollToTop(); }
  }
  function handleLogoClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    if (menuOpen) closeForNavigation();
    if (location.pathname === '/') { event.preventDefault(); scrollToTop(); }
  }
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!menuOpen) return;
    const media = window.matchMedia('(min-width: 1181px)');
    const resize = () => { if (media.matches) setMenuOpen(false); };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, [menuOpen]);
  function handleCategorySelection(destination: string) {
    Analytics.track('menu_navigation', { destination });
    if (menuOpen) closeForNavigation();
    if (location.pathname === '/conteudos') scrollToTop();
  }
  function active(path: string) {
    return location.pathname === path || (path === '/feed' && location.pathname.startsWith('/feed/')) || (path === '/promocoes' && (location.pathname === '/sorteios' || location.pathname.startsWith('/sorteio-')));
  }
  const actions = (mobile: boolean) => <>
    {commercialEntryUrl === '/anuncie' ? <Link to="/anuncie" onClick={event => handleInternalNavigation(event, '/anuncie', 'Anuncie', mobile)} className="header-action header-action-announce">ANUNCIE</Link> : <a href={commercialEntryUrl} className="header-action header-action-announce">ANUNCIE</a>}
    <Link to="/ouvir" onClick={event => handleInternalNavigation(event, '/ouvir', 'Ouvir Ao Vivo', mobile)} className="header-action header-action-listen"><span className="header-live-dot" aria-hidden="true" />OUVIR AO VIVO</Link>
    <Link to="/assistir" onClick={event => handleInternalNavigation(event, '/assistir', 'Assistir Ao Vivo', mobile)} className="header-action header-action-watch"><Video size={16} aria-hidden="true" />{mobile ? 'Assistir' : 'ASSISTIR'}</Link>
  </>;
  return <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
    <HeaderAdvertisement items={headerAdvertisements} suspended={menuOpen || accountOpen} />
    <header className="site-header fixed left-3 right-3 z-30 mx-auto max-w-[2400px] rounded-b-[16px] border border-white/20 bg-black shadow-lg sm:left-4 sm:right-4 sm:rounded-b-[20px]">
      <div className="site-header-inner">
        <Link to="/" className="site-header-brand" onClick={handleLogoClick}><img src={isHovered ? logoHeaderColor : logoHeaderwhite} alt="Rádio 88 FM" width={40} height={40} className={`h-10 w-10 object-contain ${!isHovered ? 'invert brightness-0' : ''}`} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)} /></Link>
        <nav aria-label="Navegação principal" className="site-desktop-navigation">
          {visibleNavItems.map(item => item.path === '/conteudos' ? <DesktopContentsMenu key={item.path} onSelect={handleCategorySelection} /> : <Link key={item.path} to={item.path} aria-current={active(item.path) ? 'page' : undefined} onClick={event => handleInternalNavigation(event, item.path, item.label)} className={active(item.path) ? 'text-primary' : 'text-white hover:text-primary'}>{item.label}</Link>)}
        </nav>
        <div className="site-header-actions"><div className="site-desktop-actions">{actions(false)}</div><ListenerUtilityBar onOpenChange={setAccountOpen} />
          <Dialog.Trigger asChild><button ref={toggleRef} type="button" className="mobile-navigation-trigger" aria-label="Abrir menu"><Menu size={24} aria-hidden="true" /></button></Dialog.Trigger>
        </div>
      </div>
    </header>
    <Dialog.Portal>
      <Dialog.Overlay className="mobile-navigation-overlay" />
      <Dialog.Content className="mobile-navigation-panel" aria-describedby={undefined} onOpenAutoFocus={event => { event.preventDefault(); closeRef.current?.focus(); }} onCloseAutoFocus={event => {
        event.preventDefault();
        if (navigationClose.current) {
          const main = document.getElementById('main-content');
          main?.setAttribute('tabindex', '-1'); main?.focus({ preventScroll: true });
        } else if (window.matchMedia('(min-width: 1181px)').matches) {
          document.querySelector<HTMLButtonElement>('.listener-account-trigger')?.focus();
        } else toggleRef.current?.focus();
        navigationClose.current = false;
      }}>
        <div className="mobile-navigation-head"><img src={logoHeaderwhite} alt="Rádio 88 FM" width={40} height={40} className="h-10 w-10 invert brightness-0" /><Dialog.Title className="sr-only">Menu principal</Dialog.Title><Dialog.Close ref={closeRef} className="mobile-navigation-close" aria-label="Fechar menu"><X size={24} aria-hidden="true" /></Dialog.Close></div>
        <nav aria-label="Navegação mobile" className="mobile-navigation-links">
          {visibleNavItems.map(item => item.path === '/conteudos' ? <MobileContentsMenu key={item.path} onSelect={handleCategorySelection} /> : <Link key={item.path} to={item.path} aria-current={active(item.path) ? 'page' : undefined} onClick={event => handleInternalNavigation(event, item.path, item.label, true)}>{item.label}</Link>)}
          <div className="mobile-navigation-actions">{actions(true)}</div>
        </nav>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
};
export default Header;
