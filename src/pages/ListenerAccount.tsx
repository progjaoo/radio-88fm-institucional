import {useAccount88} from '@/contexts/Account88Context';
import {Account88Page} from '@/components/account88/Account88Page';
import { useEffect, useRef, useState, type FormEvent, type ComponentProps } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatBrazilianPhone, isValidBrazilianPhone } from "@/lib/phone";
import { safeListenerReturn } from "@/services/listener-return";
import { subscribeListenerIdentity } from '@/services/listener-identity';
import {
  captureListenerAction, releaseListenerAction, listenerAccount, ListenerAccountError,
  type ListenerSession, type ProfileChanges,
} from "@/services/listener-account";

const emptyProfile: ProfileChanges = { name: "", neighborhood: "", city: "", phone: "" };
const passwordHint = "Use de 15 a 128 caracteres. Você pode colar uma senha do seu gerenciador.";
const genericEmailMessage = "Se houver uma conta elegível para este e-mail, você receberá as instruções. Confira também a caixa de spam.";
function editableProfile(session: ListenerSession | null): ProfileChanges {
  return session ? { name: session.profile.name, neighborhood: session.profile.neighborhood, city: session.profile.city, phone: formatBrazilianPhone(session.profile.phone) } : emptyProfile;
}

function Field({ label, id, ...props }: ComponentProps<typeof Input> & { label: string; id: string }) {
  return <div className="min-w-0 space-y-2"><Label htmlFor={id}>{label}</Label><Input id={id} className="min-h-11" {...props} /></div>;
}

function ProfileFields({ value, onChange, prefix }: { value: ProfileChanges; onChange: (value: ProfileChanges) => void; prefix: string }) {
  return <div className="grid min-w-0 gap-5 sm:grid-cols-2">
    <div className="sm:col-span-2"><Field id={`${prefix}-name`} name="name" label="Nome completo" autoComplete="name" required maxLength={120} value={value.name} onChange={e => onChange({ ...value, name: e.target.value })} /></div>
    <Field id={`${prefix}-neighborhood`} name="neighborhood" label="Bairro" autoComplete="address-level3" required maxLength={120} value={value.neighborhood} onChange={e => onChange({ ...value, neighborhood: e.target.value })} />
    <Field id={`${prefix}-city`} name="city" label="Cidade" autoComplete="address-level2" required maxLength={120} value={value.city} onChange={e => onChange({ ...value, city: e.target.value })} />
    <div className="sm:col-span-2"><Field id={`${prefix}-phone`} name="phone" label="WhatsApp com DDD" type="tel" inputMode="tel" autoComplete="tel-national" required maxLength={15} value={value.phone} onChange={e => onChange({ ...value, phone: formatBrazilianPhone(e.target.value) })} /></div>
  </div>;
}

function formatCpf(value: string) {
  return value.replace(/\D/g, "").slice(0, 11).replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
}

function cleanProfile(value: ProfileChanges): ProfileChanges {
  return { name: value.name.trim(), neighborhood: value.neighborhood.trim(), city: value.city.trim(), phone: value.phone.replace(/\D/g, "") };
}

export default function ListenerAccount() {
  const account=useAccount88();const [search]=useSearchParams();
  const [legacyAction]=useState(()=>typeof window!=='undefined'&&Boolean(window.location.hash));
  if(account.state==='disabled'||search.get('legacy')==='1'||legacyAction)return <LegacyListenerAccount legacyOnly={account.state!=='disabled'}/>;
  return <Account88Page/>;
}
function LegacyListenerAccount({legacyOnly=false}:{legacyOnly?:boolean}) {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const returnTo = search.getAll("returnTo").length === 1 ? safeListenerReturn(search.get("returnTo")) : null;
  // URL secrets must be removed synchronously, not in an effect (analytics also uses effects).
  const [action, setAction] = useState(captureListenerAction);
  const [session, setSession] = useState<ListenerSession | null>(null);
  const [sessionState, setSessionState] = useState<"checking" | "ready" | "error">("checking");
  const [tab, setTab] = useState(() => !legacyOnly && search.get('tab') === 'signup' ? 'signup' : 'login');
  const [profile, setProfile] = useState<ProfileChanges>(emptyProfile);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cpf, setCpf] = useState("");
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const controller = useRef<AbortController | null>(null);
  const submitting = useRef(false);
  const logoutCsrf = useRef<string | null>(null);
  const requestedTab = search.get('tab');
  useEffect(() => { setTab(!legacyOnly && requestedTab === 'signup' ? 'signup' : 'login'); setPassword(''); }, [requestedTab]);

  useEffect(() => subscribeListenerIdentity(reason => {
    if (reason !== 'logout') logoutCsrf.current = null;
    setSession(null); setProfile(emptyProfile); setPassword(''); setCpf(''); setEmail(''); setPrivacy(false); setNotice(''); setSessionState('ready');
    if (reason === 'login' && !submitting.current) {
      setSessionState('checking');
      void listenerAccount.session(controller.current?.signal).then(value => {
        setSession(value); setProfile(editableProfile(value)); setSessionState('ready');
      }).catch(error => { if (!(error instanceof DOMException && error.name === 'AbortError')) setSessionState('error'); });
    }
  }), []);

  useEffect(() => {
    if (sessionState === "ready" && session && !action && returnTo) navigate(returnTo, { replace: true });
  }, [sessionState, session, action, returnTo, navigate]);

  function acceptSession(value: ListenerSession | null) {
    setSession(value);
    setProfile(editableProfile(value));
    setSessionState("ready");
  }

  useEffect(() => {
    releaseListenerAction();
    const current = new AbortController();
    controller.current = current;
    listenerAccount.session(current.signal).then(value => {
      if (!current.signal.aborted) acceptSession(value);
    }).catch((cause: unknown) => {
      if (cause instanceof DOMException && cause.name === 'AbortError') return;
      if (!current.signal.aborted) {
        setSessionState("error");
        setError(cause instanceof ListenerAccountError ? cause.message : "Não foi possível verificar sua sessão. Tente novamente.");
      }
    });
    return () => current.abort();
  }, []);

  useEffect(() => {
    function receiveEmailLink() {
      if (!window.location.hash) return;
      const next = captureListenerAction();
      releaseListenerAction();
      if (next) { setAction(next); setPassword(""); setError(""); setNotice(""); }
    }
    window.addEventListener("hashchange", receiveEmailLink);
    return () => window.removeEventListener("hashchange", receiveEmailLink);
  }, []);

  async function run(task: () => Promise<void>) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true); setError(""); setNotice("");
    try { await task(); }
    catch (failure) {
      if (controller.current?.signal.aborted) return;
      if (failure instanceof DOMException && failure.name === 'AbortError') return;
      if (failure instanceof ListenerAccountError && failure.status === 401 && session) acceptSession(null);
      const message = failure instanceof ListenerAccountError ? failure.message : "Não foi possível concluir. Verifique sua conexão e tente novamente.";
      setError(message); toast.error(message);
    } finally {
      submitting.current = false;
      if (!controller.current?.signal.aborted) setBusy(false);
    }
  }

  function success(message: string) { setNotice(message); toast.success(message); }
  async function logout() {
    const csrf = session?.csrfToken ?? logoutCsrf.current;
    if (!csrf) return;
    logoutCsrf.current = csrf;
    await run(async () => {
      await listenerAccount.logout(csrf, controller.current?.signal);
      logoutCsrf.current = null; acceptSession(null); setTab('login'); success('Você saiu da sua conta.');
    });
  }
  function changeTab(value: string) {
    setTab(value); setPassword(""); setCpf(""); setProfile(emptyProfile); setPrivacy(false); setError(""); setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || submitting.current) return;
    if ((action && action.action !== "invalid" || !session && tab === "signup") && (password.length < 15 || password.length > 128)) {
      setError("A senha deve ter de 15 a 128 caracteres."); return;
    }
    if (!action && (session || tab === "signup")) {
      if (!profile.name.trim() || !profile.neighborhood.trim() || !profile.city.trim() || !isValidBrazilianPhone(profile.phone)) {
        setError("Preencha nome, bairro, cidade e um telefone válido com DDD."); return;
      }
      if (!session && (cpf.replace(/\D/g, "").length !== 11 || !privacy)) {
        setError("Informe os 11 dígitos do CPF e aceite o aviso de privacidade."); return;
      }
    }
    await run(async () => {
      const signal = controller.current?.signal;
      if (action) {
        if (action.action === "invalid") return;
        await listenerAccount.completeAction(action.action, action.token, password, signal);
        const message = action.action === "verify" ? "E-mail confirmado. Entre com a senha criada no cadastro." : "Senha redefinida. Entre com sua nova senha.";
        setAction(null); setPassword(""); setSession(null); setProfile(emptyProfile); setSessionState("ready"); setTab("login");
        success(message);
      } else if (session) {
        await listenerAccount.updateProfile(cleanProfile(profile), session.csrfToken, signal);
        const updated = await listenerAccount.session(signal);
        acceptSession(updated);
        if (!updated) throw new ListenerAccountError(401);
        success("Dados atualizados.");
      } else if (tab === "signup") {
        await listenerAccount.signup({ ...cleanProfile(profile), email: email.trim(), cpf: cpf.replace(/\D/g, ""), password }, signal);
        setPassword(""); setCpf(""); setProfile(emptyProfile); setPrivacy(false); setTab("login");
        success("Cadastro recebido. Confira seu e-mail para confirmar a conta antes de entrar.");
      } else if (tab === "login") {
        await listenerAccount.login({ email: email.trim(), password }, signal);
        setPassword("");
        const authenticated = await listenerAccount.session(signal);
        acceptSession(authenticated);
        if (!authenticated) throw new ListenerAccountError(401);
        setEmail(""); success("Você entrou na sua conta.");
      } else {
        if (tab === "forgot") await listenerAccount.forgotPassword(email.trim(), signal);
        else await listenerAccount.requestVerification(email.trim(), signal);
        success(genericEmailMessage);
      }
    });
  }

  const passwordField = (id: string, label: string, isNew: boolean) => <div className="space-y-2">
    <Field id={id} name="password" label={label} type="password" autoComplete={isNew ? "new-password" : "current-password"} required minLength={isNew ? 15 : undefined} maxLength={128} value={password} aria-describedby={isNew ? `${id}-hint` : undefined} onChange={e => setPassword(e.target.value)} />
    {isNew && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{passwordHint}</p>}
  </div>;
  const emailField = (id: string) => <Field id={id} name="email" label="E-mail" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} />;
  const feedback = <>{error && <p role="alert" className="break-words rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}{notice && <p role="status" className="break-words rounded-lg bg-blue-50 p-4 text-sm text-radio-blue-dark">{notice}</p>}</>;

  return <section aria-labelledby="listener-account-title" className="container max-w-5xl py-10 md:py-16">
    <Helmet>
      <title>Minha conta | Rádio 88 FM</title>
      <meta name="description" content="Acesse e gerencie seu cadastro de ouvinte da Rádio 88 FM." />
      <meta name="robots" content="noindex,nofollow,noarchive" />
      <meta name="referrer" content="no-referrer" />
      <meta property="og:title" content="Minha conta | Rádio 88 FM" />
      <meta property="og:description" content="Área do ouvinte da Rádio 88 FM." />
      <meta name="twitter:title" content="Minha conta | Rádio 88 FM" />
      <meta name="twitter:description" content="Área do ouvinte da Rádio 88 FM." />
    </Helmet>
    <Link to="/" className="text-sm font-semibold text-radio-blue underline-offset-4 hover:underline">Voltar à rádio</Link>
    <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
      <header className="min-w-0">
        <h1 id="listener-account-title" className="font-display text-3xl font-extrabold text-foreground md:text-4xl">Minha conta</h1>
        <p className="mt-4 text-muted-foreground">Seu cadastro na 88, com seus dados sempre em dia.</p>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Use a mesma conta em cada promoção. Você escolhe quando participar e aceita o regulamento de cada uma.</p>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Você pode continuar ouvindo e navegando no site sem entrar.</p>
        {returnTo && <p className="mt-5 text-sm font-semibold text-radio-blue-dark">Após entrar, você volta {returnTo === "/minhas-inscricoes" ? "às suas inscrições" : "à promoção"}. Nenhuma inscrição é feita automaticamente.</p>}
        <nav aria-label="Participação do ouvinte" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          <Link className="inline-flex min-h-11 items-center text-radio-blue-dark underline underline-offset-4" to="/promocoes">Ver promoções</Link>
          <Link className="inline-flex min-h-11 items-center text-radio-blue-dark underline underline-offset-4" to="/minhas-inscricoes">Minhas inscrições</Link>
        </nav>
      </header>
      <div className="min-w-0 space-y-5 rounded-2xl border border-radio-blue/20 bg-card p-5 sm:p-8">
        {action ? <>
          <h2 className="font-display text-xl font-bold">{action.action === "verify" ? "Confirme seu e-mail" : action.action === "reset" ? "Redefina sua senha" : "Link inválido"}</h2>
          {action.action === "invalid" ? <p>Este link está incompleto ou inválido. Solicite um novo link para continuar.</p> : <form aria-label={action.action === "verify" ? "Confirmar e-mail" : "Redefinir senha"} onSubmit={submit} className="space-y-5">
            <p className="text-sm text-muted-foreground">{action.action === "verify" ? "Informe a mesma senha criada no cadastro para confirmar seu e-mail. Nada será alterado até você confirmar." : "Escolha uma nova senha. Nada será alterado até você confirmar."}</p>
            <fieldset disabled={busy} className="min-w-0 space-y-5">{passwordField("action-password", action.action === "verify" ? "Senha criada no cadastro" : "Nova senha", action.action === "reset")}<Button type="submit" className="min-h-11 w-full whitespace-normal">{busy ? "Salvando..." : action.action === "verify" ? "Confirmar e-mail" : "Salvar nova senha"}</Button></fieldset>
          </form>}
          {feedback}
          <Button variant="link" disabled={busy} className="h-auto whitespace-normal px-0" onClick={() => { setAction(null); setPassword(""); setError(""); setTab("login"); }}>Voltar para entrar</Button>
        </> : sessionState === "checking" ? <p role="status">Verificando sua sessão...</p> : sessionState === "error" ? <>
          {feedback}<Button disabled={busy} variant="outline" className="h-auto min-h-11 w-full whitespace-normal py-3" onClick={() => run(async () => acceptSession(await listenerAccount.session(controller.current?.signal)))}>Tentar verificar a sessão novamente</Button>
        </> : session ? <>
          <h2 className="font-display text-xl font-bold">Seus dados</h2>{legacyOnly&&<p className="text-sm">Seu cadastro anterior continua disponível. <Link className="text-radio-blue underline" to="/minha-conta">Entrar na Conta 88 e vincular meu cadastro</Link>.</p>}
          <form aria-label="Atualizar cadastro" onSubmit={submit} className="space-y-5">
            <fieldset disabled={busy} className="min-w-0 space-y-5">
              <ProfileFields prefix="profile" value={profile} onChange={setProfile} />
              <Field id="profile-email" name="email" label="E-mail (não editável)" type="email" autoComplete="username" readOnly value={session.profile.email} />
              <Field id="profile-cpf" name="cpf" label="CPF (não editável)" readOnly value={session.profile.cpfMasked} />
              <Button type="submit" className="min-h-11 w-full">{busy ? "Salvando..." : "Salvar alterações"}</Button>
            </fieldset>
          </form>
          {feedback}
          <Button variant="outline" className="min-h-11 w-full" disabled={busy} onClick={() => void logout()}>Sair da conta</Button>
        </> : <Tabs value={tab === "signup" ? "signup" : "login"} onValueChange={changeTab} className="min-w-0">
          <TabsList aria-label="Acesso à conta" className="grid h-12 w-full grid-cols-2"><TabsTrigger disabled={busy} value="login" className="min-h-10">Entrar</TabsTrigger>{!legacyOnly&&<TabsTrigger disabled={busy} value="signup" className="min-h-10">Criar conta</TabsTrigger>}</TabsList>
          <TabsContent value="login" className="mt-6 space-y-5">
            <h2 className="font-display text-xl font-bold">{tab === "forgot" ? "Recuperar senha" : tab === "verification" ? "Reenviar confirmação" : "Entre na sua conta"}</h2>
            <form aria-label={tab === "forgot" ? "Recuperar senha" : tab === "verification" ? "Reenviar confirmação" : "Entrar na conta"} onSubmit={submit} className="space-y-5">
              <fieldset disabled={busy} className="min-w-0 space-y-5">{emailField("login-email")}{tab === "login" && passwordField("login-password", "Senha", false)}
                <Button type="submit" className="min-h-11 w-full">{busy ? "Enviando..." : tab === "login" ? "Entrar na conta" : "Enviar instruções"}</Button>
              </fieldset>
            </form>
            {feedback}
            <div className="flex flex-col items-start gap-2">
              {tab !== "forgot" && <Button variant="link" disabled={busy} className="min-h-11 whitespace-normal px-0 text-left" onClick={() => { setTab("forgot"); setPassword(""); setError(""); setNotice(""); }}>Esqueci minha senha</Button>}
              {tab !== "verification" && <Button variant="link" disabled={busy} className="min-h-11 whitespace-normal px-0 text-left" onClick={() => { setTab("verification"); setPassword(""); setError(""); setNotice(""); }}>Reenviar confirmação de e-mail</Button>}
              {tab !== "login" && <Button variant="link" disabled={busy} className="min-h-11 px-0" onClick={() => changeTab("login")}>Voltar para entrar</Button>}
            </div>
          </TabsContent>
          <TabsContent value="signup" className="mt-6 space-y-5">
            <h2 className="font-display text-xl font-bold">Crie seu cadastro</h2>
            <form aria-label="Criar conta" onSubmit={submit} className="space-y-5">
              <fieldset disabled={busy} className="min-w-0 space-y-5">
                <ProfileFields prefix="signup" value={profile} onChange={setProfile} />
                <Field id="signup-cpf" name="cpf" label="CPF" inputMode="numeric" autoComplete="off" required minLength={14} maxLength={14} value={cpf} onChange={e => setCpf(formatCpf(e.target.value))} />
                {emailField("signup-email")}{passwordField("signup-password", "Crie uma senha", true)}
                <label className="flex items-start gap-3 text-sm leading-relaxed"><input name="privacyAccepted" type="checkbox" required checked={privacy} onChange={e => setPrivacy(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-radio-blue" /><span>Li e aceito o <Link to="/privacidade" target="_blank" rel="noopener noreferrer" className="text-radio-blue underline">aviso de privacidade</Link> para criar meu cadastro.</span></label>
                <Button type="submit" className="min-h-11 w-full">{busy ? "Enviando..." : "Criar minha conta"}</Button>
              </fieldset>
            </form>
            {feedback}
          </TabsContent>
        </Tabs>}
        {logoutCsrf.current && !session && !busy && <Button type="button" className="min-h-11 w-full" variant="outline" onClick={() => void logout()}>Tentar sair novamente</Button>}
      </div>
    </div>
  </section>;
}
