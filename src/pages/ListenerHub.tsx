import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router';
import { Headphones, MessageCircle, Music2, Settings2, TicketCheck, Vote, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider } from '@/components/ui/sidebar';
import { Account88Page } from '@/components/account88/Account88Page';
import { useAccount88 } from '@/contexts/Account88Context';
import { Account88Error, account88Api, account88MusicRequestsEnabled, type Account88MusicRequest } from '@/services/account88';
import { activePoll, pollsEnabled } from '@/services/public-polls';
import { useProgramming } from '@/services/programming/ProgrammingProvider';
import { listenerLoginHref } from '@/services/listener-return';
import { listenerIdentityEpoch, subscribeListenerIdentity } from '@/services/listener-identity';
import MyPromotionEntries from './MyPromotionEntries';
import './ListenerHub.css';

type SectionId = 'entries' | 'music' | 'poll' | 'chat' | 'account';
const sections: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: 'entries', label: 'Minhas inscrições', icon: TicketCheck },
  { id: 'music', label: 'Pedir música', icon: Music2 },
  { id: 'poll', label: 'Enquetes', icon: Vote },
  { id: 'chat', label: 'Chat 88 FM', icon: MessageCircle },
  { id: 'account', label: 'Configurações da Conta', icon: Settings2 },
];
const validSections = new Set<SectionId>(sections.map(({ id }) => id));
function sectionFrom(search: URLSearchParams): SectionId {
  const section = search.get('section') as SectionId | null;
  return section && validSections.has(section) ? section : 'entries';
}
function localTime(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(value));
}
const statusLabel: Record<Account88MusicRequest['status'], string> = {
  received: 'Recebido', reviewing: 'Em análise', attended: 'Atendido', not_attended: 'Não atendido',
};

export default function ListenerHub() {
  const location = useLocation();
  const navigate = useNavigate();
  const selected = sectionFrom(new URLSearchParams(location.search));
  const [menuOpen, setMenuOpen] = useState(false);
  const choose = (section: SectionId) => { navigate(`${location.pathname}?section=${section}`); setMenuOpen(false); };
  const selectedLabel = sections.find(({ id }) => id === selected)!.label;
  return <main className="listener-hub container" aria-labelledby="listener-hub-title">
    <Helmet><title>Área do Ouvinte | Rádio 88 FM</title><meta name="robots" content="noindex,nofollow,noarchive"/><meta name="referrer" content="no-referrer"/></Helmet>
    <header className="listener-hub-heading">
      <p className="listener-hub-kicker">Conta 88</p>
      <h1 id="listener-hub-title">Área do Ouvinte</h1>
      <p>Seus serviços e participações com a Rádio 88 FM.</p>
    </header>
    <SidebarProvider className="listener-hub-sidebar-provider">
      <div className="listener-hub-layout">
        <nav className="listener-hub-nav" aria-label="Área do Ouvinte">
          <button className="listener-hub-mobile-menu" aria-label="Navegar pela Área do Ouvinte" type="button" aria-expanded={menuOpen} aria-controls="listener-hub-menu" onClick={() => setMenuOpen(value => !value)}>{selectedLabel}<span aria-hidden="true">{menuOpen ? '−' : '+'}</span></button>
          <SidebarGroup id="listener-hub-menu" className={`listener-hub-sidebar-group ${menuOpen ? 'is-open' : ''}`}><SidebarGroupContent><SidebarMenu className="listener-hub-sidebar-menu">
            {sections.map(({ id, label, icon: Icon }) => <SidebarMenuItem key={id}>
              <SidebarMenuButton type="button" size="lg" isActive={selected === id} aria-current={selected === id ? 'page' : undefined} onClick={() => choose(id)}>
                <Icon size={18} aria-hidden="true"/><span>{label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>)}
          </SidebarMenu></SidebarGroupContent></SidebarGroup>
        </nav>
        <section className="listener-hub-content" aria-label={selectedLabel}>
          {selected === 'entries' && <MyPromotionEntries embedded/>}
          {selected === 'music' && <MusicRequestSection/>}
          {selected === 'poll' && <PollSection/>}
          {selected === 'chat' && <ChatSection/>}
          {selected === 'account' && <Account88Page embedded/>}
        </section>
      </div>
    </SidebarProvider>
  </main>;
}

function MusicRequestSection() {
  const account = useAccount88();
  const [items, setItems] = useState<Account88MusicRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [message, setMessage] = useState('');
  const [nextAllowedAt, setNextAllowedAt] = useState('');
  const [reload, setReload] = useState(0);
  const idempotencyKey = useRef<string | null>(null);
  const submitController = useRef<AbortController | null>(null);
  const payload = useRef({ songTitle: '', artist: '', message: '' });
  payload.current = { songTitle, artist, message };
  const signedIn = account.state === 'active' && !!account.identityKey;

  const load = useCallback(async (signal: AbortSignal) => {
    if (!account88MusicRequestsEnabled || !signedIn) { setItems([]); return; }
    setLoading(true);
    try {
      const token = await account.getSessionToken();
      if (!token || signal.aborted) return;
      const result = await account88Api.myMusicRequests(token, 1, signal);
      if (!signal.aborted) setItems(result.items);
    } catch (cause) {
      if (!signal.aborted) setError(cause instanceof Error ? cause.message : 'Não foi possível consultar seus pedidos.');
    } finally { if (!signal.aborted) setLoading(false); }
  }, [account.identityKey, account.state, reload]);

  useEffect(() => {
    const controller = new AbortController();
    setItems([]); setError('');
    void load(controller.signal);
    const unsubscribe = subscribeListenerIdentity(() => {
      controller.abort(); submitController.current?.abort(); submitController.current = null;
      idempotencyKey.current = null; setItems([]); setSuccess(''); setBusy(false);
      setSongTitle(''); setArtist(''); setMessage(''); setError(''); setNextAllowedAt('');
    });
    return () => { controller.abort(); unsubscribe(); };
  }, [load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !signedIn) return;
    setError(''); setSuccess(''); setNextAllowedAt(''); setBusy(true);
    const key = idempotencyKey.current ?? (idempotencyKey.current = crypto.randomUUID());
    const controller = new AbortController();
    submitController.current?.abort();
    submitController.current = controller;
    const epoch = listenerIdentityEpoch();
    try {
      const token = await account.getSessionToken();
      if (controller.signal.aborted || epoch !== listenerIdentityEpoch()) return;
      if (!token) throw new Account88Error(401);
      const input = { songTitle: payload.current.songTitle.trim(), artist: payload.current.artist.trim(), ...(payload.current.message.trim() && { message: payload.current.message.trim() }) };
      const result = await account88Api.musicRequests(token, input, key, controller.signal);
      if (controller.signal.aborted || epoch !== listenerIdentityEpoch()) return;
      idempotencyKey.current = null;
      setSuccess(`Pedido recebido: ${result.receipt}`);
      setSongTitle(''); setArtist(''); setMessage('');
      setReload(value => value + 1);
    } catch (cause) {
      if (controller.signal.aborted || epoch !== listenerIdentityEpoch()) return;
      if (cause instanceof Account88Error && [400, 401, 403, 404, 409, 422, 429].includes(cause.status)) {
        idempotencyKey.current = null;
      }
      if (cause instanceof Account88Error && cause.code === 'MUSIC_REQUEST_QUOTA_REACHED') {
        const details = cause.details as { nextAllowedAt?: unknown } | undefined;
        if (typeof details?.nextAllowedAt === 'string') setNextAllowedAt(localTime(details.nextAllowedAt));
        setError(details?.nextAllowedAt ? `Você já enviou um pedido nesta janela. Poderá pedir novamente após ${localTime(String(details.nextAllowedAt))}.` : cause.message);
      } else setError(cause instanceof Error ? cause.message : 'Não foi possível enviar o pedido. Tente novamente.');
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }

  if (!account88MusicRequestsEnabled) return <div className="listener-hub-panel-state"><h2>Pedidos de música</h2><p>O serviço de pedidos está temporariamente indisponível.</p></div>;
  if (account.state === 'loading') return <p role="status" className="listener-hub-loading">Verificando sua Conta 88…</p>;
  if (!signedIn) return <div className="listener-hub-panel-state"><h2>Entre para pedir uma música</h2><p>O pedido fica vinculado à sua Conta 88. Sua conta e seu limite são conferidos pela Rádio.</p><Button asChild className="listener-hub-primary"><Link to={listenerLoginHref('/area-do-ouvinte?section=music')}>Entrar na Conta 88</Link></Button></div>;

  return <div className="listener-hub-section">
    <div className="listener-hub-section-heading"><div><p className="listener-hub-eyebrow">Sua Conta 88</p><h2>Pedir música</h2><p>Envie um pedido para a equipe da rádio. Ele será analisado antes de ir ao ar.</p></div></div>
    <div className="listener-music-layout">
      <form className="listener-music-form" onSubmit={submit}>
        <label>Nome da música<Input value={songTitle} onChange={event => setSongTitle(event.target.value)} required maxLength={120} autoComplete="off" disabled={busy || !!idempotencyKey.current}/></label>
        <label>Artista<Input value={artist} onChange={event => setArtist(event.target.value)} required maxLength={120} autoComplete="off" disabled={busy || !!idempotencyKey.current}/></label>
        <label>Mensagem para a equipe <span>(opcional)</span><Textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={280} rows={3} placeholder="Escreva uma dedicatória curta." disabled={busy || !!idempotencyKey.current}/><small>{message.length}/280 caracteres. Não inclua dados pessoais.</small></label>
        <p className="listener-music-note"><Headphones size={16} aria-hidden="true"/> Sugestão inicial: um pedido por hora. O limite efetivo é aplicado no servidor.</p>
        {error && <p role="alert" className="listener-hub-alert">{error}</p>}
        {success && <p role="status" className="listener-hub-success">{success}</p>}
        {nextAllowedAt && <p className="listener-music-next">Próximo horário: {nextAllowedAt}</p>}
        <Button type="submit" className="listener-hub-primary" disabled={busy || !songTitle.trim() || !artist.trim()}>{busy ? 'Enviando…' : idempotencyKey.current ? 'Tentar novamente o mesmo pedido' : 'Enviar pedido'}</Button>
        {idempotencyKey.current && !busy && <p className="listener-music-note">Para evitar pedidos duplicados, mantenha os mesmos dados ao tentar novamente.</p>}
      </form>
      <div className="listener-music-history">
        <div className="listener-music-history-heading"><h3>Seus pedidos</h3><button type="button" onClick={() => setReload(value => value + 1)}>Atualizar</button></div>
        {loading ? <p role="status">Carregando seus pedidos…</p> : items.length ? <ul>{items.map(item => <li key={item.id}>
          <div><strong>{item.songTitle}</strong><span>{item.artist}{item.programName ? ` · ${item.programName}` : ''}</span><time dateTime={item.createdAt}>{localTime(item.createdAt)}</time></div>
          <span className={`listener-music-status status-${item.status}`}>{statusLabel[item.status]}</span>
          <small>Protocolo {item.receipt}</small>
        </li>)}</ul> : <div className="listener-music-empty"><Music2 size={22} aria-hidden="true"/><p>Você ainda não enviou pedidos.</p></div>}
      </div>
    </div>
  </div>;
}

function PollSection() {
  const programming = useProgramming();
  const [state, setState] = useState<'loading' | 'empty' | 'ready' | 'error'>('loading');
  const [poll, setPoll] = useState<{ slug: string; question: string; programName: string } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setPoll(null);
    if (programming.status === 'loading') { setState('loading'); return () => controller.abort(); }
    if (programming.status === 'unavailable' || !pollsEnabled) { setState('error'); return () => controller.abort(); }
    if (!programming.current) { setState('empty'); return () => controller.abort(); }
    setState('loading');
    activePoll(programming.current.id, controller.signal)
      .then(value => { if (!controller.signal.aborted) { setPoll(value); setState(value ? 'ready' : 'empty'); } })
      .catch(() => { if (!controller.signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [programming.status, programming.current?.id, retry]);
  if (state === 'loading') return <p role="status" className="listener-hub-loading">Verificando a enquete do programa no ar…</p>;
  if (state === 'empty') return <div className="listener-hub-panel-state"><h2>Enquetes</h2><p>Não há enquetes ativas no momento</p></div>;
  if (state === 'error') return <div className="listener-hub-panel-state" role="alert"><h2>Enquetes</h2><p>A consulta da programação ou das enquetes está indisponível. Tente novamente mais tarde.</p><Button variant="outline" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button></div>;
  return <div className="listener-hub-panel-state"><p className="listener-hub-eyebrow">{poll?.programName} · Participe</p><h2>{poll?.question}</h2><p>Você será direcionado à página segura de participação. A enquete pode ser anônima; entrar na Conta 88 é opcional quando o regulamento permitir.</p><Button asChild className="listener-hub-primary"><Link to={`/enquetes/${encodeURIComponent(poll!.slug)}`}>Participar da enquete</Link></Button></div>;
}

function ChatSection() {
  return <div className="listener-hub-panel-state listener-chat-preview">
    <p className="listener-hub-eyebrow">Conversa com a 88</p><h2>Chat 88 FM</h2>
    <p>Estamos preparando um espaço para conversar com a equipe durante a programação.</p>
    <span className="listener-chat-badge"><MessageCircle size={16} aria-hidden="true"/> Em breve</span>
    <small>Esta prévia é somente visual. O chat ainda não recebe nem transmite mensagens.</small>
  </div>;
}
