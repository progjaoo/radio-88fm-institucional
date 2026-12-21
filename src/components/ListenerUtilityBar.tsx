import {useAccount88} from '@/contexts/Account88Context';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { UserRound } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { listenerLoginHref } from '@/services/listener-return';
import { listenerAccount, type ListenerSessionSummary } from '@/services/listener-account';
import { notifyListenerIdentity, subscribeListenerIdentity } from '@/services/listener-identity';

export default function ListenerUtilityBar({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const account88=useAccount88();
  const clerkSignedIn=account88.state==='active'||account88.state==='onboarding';
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const loginHref = listenerLoginHref(location.pathname);
  function changeOpen(value: boolean) { setOpen(value); onOpenChange?.(value); }
  const [summary, setSummary] = useState<ListenerSessionSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const logoutCsrf = useRef<string | null>(null);
  const knownSubject = useRef<string | null>(null);
  useEffect(() => {
    const controller = new AbortController(); let epoch = 0;
    async function refresh() {
      const current = ++epoch; setSummary(null);
      try {
        const value = await listenerAccount.summary(controller.signal);
        if (!controller.signal.aborted && epoch === current) {
          if (knownSubject.current && knownSubject.current !== value?.subject) notifyListenerIdentity('expired');
          knownSubject.current = value?.subject ?? null; setSummary(value);
        }
      }
      catch { /* Account availability must never interrupt public navigation or streaming. */ }
    }
    const visible = () => { if (document.visibilityState === 'visible') void refresh(); };
    const unsubscribe = subscribeListenerIdentity(reason => {
      ++epoch; setSummary(null); knownSubject.current = null; if (reason !== 'logout') logoutCsrf.current = null; setOpen(false); onOpenChange?.(false);
      if (reason === 'login') void refresh();
    });
    void refresh(); window.addEventListener('focus', visible); document.addEventListener('visibilitychange', visible);
    return () => { ++epoch; controller.abort(); unsubscribe(); window.removeEventListener('focus', visible); document.removeEventListener('visibilitychange', visible); };
  }, [onOpenChange]);
  async function logout() {
    if(clerkSignedIn){if(busy)return;setBusy(true);setError('');try{await account88.signOut();}catch{setError('Não foi possível sair. Tente novamente.');}finally{setBusy(false);}return;}

    const csrf = summary?.csrfToken ?? logoutCsrf.current;
    if (!csrf || busy) return; logoutCsrf.current = csrf; setBusy(true); setError('');
    try { await listenerAccount.logout(csrf); logoutCsrf.current = null; }
    catch { setError('Não foi possível sair. Tente novamente.'); }
    finally { setBusy(false); }
  }
  return <div className="listener-account">
    <DropdownMenu open={open} onOpenChange={changeOpen}>
      <DropdownMenuTrigger asChild><button type="button" className="listener-account-trigger" aria-label="Minha conta"><UserRound size={20} aria-hidden="true" /></button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="listener-account-menu" onCloseAutoFocus={() => onOpenChange?.(false)}>
        {clerkSignedIn || summary ? <>
          <DropdownMenuItem asChild><Link to="/area-do-ouvinte?section=entries">Área do Ouvinte</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/area-do-ouvinte?section=account">Minha conta</Link></DropdownMenuItem>
          <DropdownMenuItem disabled={busy} onSelect={() => void logout()}>{busy ? 'Saindo…' : 'Sair'}</DropdownMenuItem>
        </> : <>
          <DropdownMenuItem asChild><Link to={loginHref}>Entrar</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to={loginHref + (loginHref.includes('?') ? '&' : '?') + 'tab=signup'}>Cadastre-se</Link></DropdownMenuItem>
        </>}
      </DropdownMenuContent>
    </DropdownMenu>
    {error && <div role="alert" className="listener-account-error"><p>{error}</p><button type="button" onClick={() => void logout()} disabled={busy}>Tentar sair novamente</button></div>}
  </div>;
}
