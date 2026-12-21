import {useAccount88} from '@/contexts/Account88Context';
import {account88Api} from '@/services/account88';
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { Helmet } from "react-helmet-async";
import { SITE_ORIGIN } from '@/config/site';
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { JourneyLoading, JourneyNav } from "@/components/promotions/Journey";
import { journeyDate, journeyDeadline, registrationNumber } from "@/components/promotions/journey-format";
import { SweepstakeImage } from '@/components/promotions/SweepstakeImage';
import { sweepstakeLabels, type SweepstakeDetail } from '@/services/sweepstakes/api';
import { subscribeListenerIdentity } from '@/services/listener-identity';
import { listenerAccount, type ListenerSession } from "@/services/listener-account";
import { listenerLoginHref } from "@/services/listener-return";
import { promotionApi, type Promotion, type PromotionReceipt } from "@/services/promotion";

function enrollmentPromotion(editorial: SweepstakeDetail): Promotion {
  return { slug: editorial.enrollmentSlug, title: editorial.title, version: editorial.ruleVersion, regulation: editorial.regulation, externalRequirements: editorial.externalRequirements, winnerCount: editorial.winnerCount, alternateCount: editorial.alternateCount, enrollmentEnabled: editorial.enrollmentEnabled, externalVerification: 'manual_by_marketing' };
}
export default function PromotionEntry({ editorial }: { editorial?: SweepstakeDetail } = {}) {
  const account88=useAccount88();
  const clerkMode=account88.identityKey!==null;
  const enrollmentController=useRef<AbortController|null>(null);
  const params = useParams();
  const slug = editorial?.enrollmentSlug ?? params.slug ?? '';
  const [promotion, setPromotion] = useState<Promotion | null>(() => editorial ? enrollmentPromotion(editorial) : null);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [receipt, setReceipt] = useState<PromotionReceipt | null>(null);
  const [retry, setRetry] = useState(0);
  const activeSlug = useRef(slug);
  const submitting = useRef(false);
  const sessionEpoch = useRef(0);
  const receiptOwner = useRef<string | null>(null);
  const confirmedReceipt = useRef<PromotionReceipt | null>(null);
  const [session, setSession] = useState<ListenerSession | null>(null);
  const [sessionChecking, setSessionChecking] = useState(true);
  const validatingSession = useRef(true);
  activeSlug.current = slug;
  useEffect(() => {
    if (editorial && window.location.hash === '#inscricao') document.getElementById('inscricao')?.scrollIntoView?.({ block: 'start' });
  }, [editorial]);
  useEffect(() => {
    if (editorial) { setPromotion(enrollmentPromotion(editorial)); return; }
    const controller = new AbortController();
    activeSlug.current = slug;
    setPromotion(null); setAccepted(false); setReceipt(null); setError(""); setUnavailable(false); setBusy(false);
    receiptOwner.current = null;
    confirmedReceipt.current = null;
    promotionApi.get(slug, controller.signal).then(value => { if (!controller.signal.aborted) setPromotion(value); })
      .catch(() => { if (!controller.signal.aborted) setUnavailable(true); });
    return () => { controller.abort(); };
  }, [slug, retry, editorial]);
  useEffect(() => {
    const controller = new AbortController();
    async function revalidate() {
      const epoch = ++sessionEpoch.current;
      // Hide personal confirmation while another tab may have changed the account.
      validatingSession.current = true; setSessionChecking(true);
      setReceipt(null); setSession(null); setAccepted(false);
      try {
        if(clerkMode||account88.state==='loading'||account88.state==='error'){
          const profile=account88.state==='active'?account88.profile:null;
          if(profile&&receiptOwner.current===profile.id)setReceipt(confirmedReceipt.current);
          else{receiptOwner.current=null;confirmedReceipt.current=null;}
          return;
        }
        const value = await listenerAccount.session(controller.signal);
        if (controller.signal.aborted || epoch !== sessionEpoch.current) return;
        setSession(value);
        if (value && receiptOwner.current === value.profile.id) setReceipt(confirmedReceipt.current);
        else { receiptOwner.current = null; confirmedReceipt.current = null; setReceipt(null); }
      } catch { if (!controller.signal.aborted && epoch === sessionEpoch.current) { receiptOwner.current = null; confirmedReceipt.current = null; setReceipt(null); } }
      finally { if (!controller.signal.aborted && epoch === sessionEpoch.current) { validatingSession.current = false; setSessionChecking(false); } }
    }
    const refresh = () => { if (document.visibilityState === "visible") void revalidate(); };
    const unsubscribe = subscribeListenerIdentity(reason => {
      ++sessionEpoch.current; validatingSession.current = false;
      receiptOwner.current = null; confirmedReceipt.current = null;
      setReceipt(null); setSession(null); setAccepted(false); setSessionChecking(false); setBusy(false); setError('');
      if (reason === 'login') void revalidate();
    });
    void revalidate();
    window.addEventListener("focus", refresh); document.addEventListener("visibilitychange", refresh);
    return () => { ++sessionEpoch.current; validatingSession.current = true; controller.abort(); enrollmentController.current?.abort(); unsubscribe(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [slug,account88.state,account88.identityKey,account88.profile?.id]);
  useEffect(() => () => { activeSlug.current = ""; }, []);
  async function enroll() {
    if (!promotion || promotion.slug !== slug || !accepted || submitting.current || validatingSession.current) return;
    submitting.current = true; setBusy(true); setError("");
    const epoch = sessionEpoch.current;
    const request=new AbortController();enrollmentController.current=request;
    try {
      if(clerkMode){
        if(account88.state!=='active'||!account88.profile){setError('Conclua sua Conta 88 antes de se inscrever.');return;}
        const token=await account88.getSessionToken();if(request.signal.aborted||epoch!==sessionEpoch.current)return;if(!token)throw Error('Session required');
        const result=await account88Api.enroll(token,slug,{ruleVersion:promotion.version,accepted:true},request.signal);
        if(!request.signal.aborted&&activeSlug.current===slug&&epoch===sessionEpoch.current){receiptOwner.current=account88.profile.id;confirmedReceipt.current=result;setReceipt(result);toast.success('Inscrição confirmada.');}
        return;
      }
      if(account88.state==='loading'||account88.state==='error')throw Error('Session unavailable');
      const session = await listenerAccount.session(request.signal);
      if (activeSlug.current !== slug || epoch !== sessionEpoch.current) return;
      if (!session) { setError("Entre ou crie sua conta verificada antes de se inscrever. Depois, retorne e confirme sua inscrição."); return; }
      const result = await promotionApi.enroll(slug, promotion.version, session.csrfToken);
      if (activeSlug.current === slug && epoch === sessionEpoch.current) { receiptOwner.current = session.profile.id; confirmedReceipt.current = result; setSession(session); setReceipt(result); toast.success("Inscrição confirmada."); }
    } catch {
      if (activeSlug.current === slug && epoch === sessionEpoch.current) setError("Não foi possível se inscrever. Confira sua sessão, o regulamento e o período da promoção antes de tentar novamente.");
    } finally { submitting.current = false; if (activeSlug.current === slug) setBusy(false); }
  }
  const hasSession=clerkMode?account88.state==='active'&&Boolean(account88.profile):Boolean(session);
  const visibleReceipt=clerkMode&&receiptOwner.current!==account88.profile?.id?null:receipt;
  return <section className={editorial ? "journey-shell promotion-detail-page" : "journey-shell"} aria-labelledby="promotion-title">
    <Helmet><title>{promotion ? `${promotion.title} | Rádio 88 FM` : "Sorteio | Rádio 88 FM"}</title><meta name="robots" content={editorial ? 'index,follow' : 'noindex,nofollow,noarchive'} /><meta name="referrer" content="no-referrer" />
      {editorial && <meta name="description" content={editorial.summary} />}{editorial && <link rel="canonical" href={`${SITE_ORIGIN}${editorial.publicPath}`} />}
      {editorial && <meta property="og:title" content={editorial.title} />}{editorial && <meta property="og:description" content={editorial.summary} />}{editorial && <meta property="og:url" content={`${SITE_ORIGIN}${editorial.publicPath}`} />}{editorial?.cover && <meta property="og:image" content={editorial.cover.url} />}{editorial?.cover && <meta property="og:image:alt" content={editorial.cover.altText} />}
      {editorial && <meta property="og:type" content="website" />}{editorial && <meta name="twitter:title" content={editorial.title} />}{editorial && <meta name="twitter:description" content={editorial.summary} />}{editorial?.cover && <meta name="twitter:image" content={editorial.cover.url} />}{editorial?.cover && <meta name="twitter:image:alt" content={editorial.cover.altText} />}
      {editorial && <meta property="og:image:type" content={editorial.cover ? 'image/webp' : 'image/png'} />}{editorial && <meta property="og:image:width" content={String(editorial.cover?.width ?? 512)} />}{editorial && <meta property="og:image:height" content={String(editorial.cover?.height ?? 512)} />}
    </Helmet>
    <JourneyNav />
    {editorial ? <div className="sweepstake-detail-hero"><SweepstakeImage media={editorial.cover} priority /><div><span className="journey-status" data-state={editorial.entriesState}>{sweepstakeLabels[editorial.entriesState]}</span><h1 id="promotion-title">{editorial.title}</h1>{!editorial.winners?.length && <p className="journey-intro">{editorial.summary}</p>}{!editorial.winners?.length && editorial.startsAt && <p className="journey-period">Inscrições de {journeyDeadline(editorial.startsAt)}{editorial.endsAt ? ` até ${journeyDeadline(editorial.endsAt)}` : ''}.</p>}
      {editorial.winners?.length > 0 && <section className="sweepstake-winners" aria-labelledby="sweepstake-winners-title">
        <h2 id="sweepstake-winners-title">Resultado do sorteio</h2>
        <ul>{editorial.winners.map(winner => <li key={winner.registrationNumber}>
          <strong>{winner.name}</strong>
          <span>Código do contemplado <b>{registrationNumber(winner.registrationNumber)}</b></span>
        </li>)}</ul>
      </section>}
      </div></div> : <h1 id="promotion-title">{promotion?.slug === slug ? promotion.title : "Participar de uma promoção"}</h1>}
    {unavailable ? <div className="journey-state" role="alert"><h2>Promoção indisponível</h2><p>Ela pode estar fora do período de inscrições. Consulte as promoções disponíveis ou tente novamente.</p><div className="flex flex-wrap gap-3"><Button asChild variant="outline" className="journey-secondary"><Link to="/promocoes">Ver promoções</Link></Button><Button type="button" className="journey-primary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button></div></div>
      : !promotion || promotion.slug !== slug ? <JourneyLoading label="Carregando regulamento…" />
      : <div className={editorial?.entriesState === "closed" && editorial.winners?.length ? "journey-detail journey-detail-result" : "journey-detail"}><section className="journey-rule" aria-labelledby="regulation-title">
        {editorial && <><h2>Sobre o sorteio</h2><p>{editorial.description}</p><h2 className="mt-7">O prêmio</h2><p>{editorial.prizeDescription}</p>{editorial.gallery.length > 0 && <div className="sweepstake-gallery" aria-label="Fotos do prêmio">{editorial.gallery.map(image => <SweepstakeImage key={image.id} media={image} gallery />)}</div>}</>}
        <h2 id="regulation-title">Regulamento · versão {promotion.version}</h2>
        {promotion.winnerCount !== undefined && <p>{promotion.winnerCount} {promotion.winnerCount === 1 ? "ganhador" : "ganhadores"}{(promotion.alternateCount ?? 0) > 0 ? " e " + promotion.alternateCount + (promotion.alternateCount === 1 ? " suplente" : " suplentes") : ""}.{!editorial?.winners?.length && " Resultados sujeitos à conferência antes da entrega."}</p>}
        <p>{promotion.regulation}</p>
        {promotion.externalRequirements && <><h3 className="mt-6 font-semibold">Condições de participação</h3><p>{promotion.externalRequirements}</p><p className="text-sm text-muted-foreground">Ações externas, como seguir o Instagram, são conferidas manualmente pela equipe de marketing antes da entrega do prêmio.</p></>}
        {editorial && <p className="text-sm"><a href={/^https?:\/\//.test(editorial.privacyNoticeUrl) || /^\/(?!\/)/.test(editorial.privacyNoticeUrl) ? editorial.privacyNoticeUrl : '/privacidade'} className="underline underline-offset-4">Aviso de privacidade</a></p>}
      </section>{!(editorial?.entriesState === "closed" && editorial.winners?.length) && <section id="inscricao" className="journey-enroll" aria-labelledby="enroll-title">
        <h2 id="enroll-title">{visibleReceipt ? "Inscrição confirmada" : editorial && editorial.entriesState !== 'open' ? sweepstakeLabels[editorial.entriesState] : 'Participe deste sorteio'}</h2>
        {visibleReceipt ? <div role="status"><p className="journey-registration-number">Inscrição nº {registrationNumber(visibleReceipt.registrationNumber)}</p><p>{promotion.title}</p><p className="mt-3 text-sm">Regulamento aceito: versão {visibleReceipt.ruleVersion}.<br />Data: {journeyDate(visibleReceipt.acceptedAt)}</p><details className="journey-receipt"><summary>Referência técnica</summary><code>{visibleReceipt.receipt}</code></details><Button asChild className="journey-primary mt-4"><Link to="/minhas-inscricoes">Minhas inscrições</Link></Button></div>
          : editorial && editorial.entriesState !== 'open' ? <><p>{sweepstakeLabels[editorial.entriesState]}. Você pode consultar o prêmio e o regulamento, sem confirmar uma nova inscrição.</p><Button asChild variant="outline" className="journey-secondary mt-4"><Link to="/minhas-inscricoes">Minhas inscrições</Link></Button></>
          : <><p>Uma inscrição por ouvinte neste sorteio. {hasSession ? "Você está na sua conta de ouvinte. Leia o regulamento e confirme para participar." : "Use sua conta verificada para participar."}</p>{!hasSession && <Button asChild variant={editorial ? 'default' : 'outline'} className={`${editorial ? 'journey-primary' : 'journey-secondary'} mt-4`}><Link to={listenerLoginHref(editorial?.publicPath ?? `/promocoes/${slug}`)}>Entrar ou criar minha conta</Link></Button>}
            {!hasSession && <p className="mt-3 text-sm text-muted-foreground">Entrar não realiza uma inscrição. Você continua ouvindo a rádio sem login.</p>}
            {sessionChecking && <p role="status" className="text-sm text-muted-foreground">Verificando sua sessão…</p>}
            {(hasSession || !editorial) && <><label className="mt-6 flex min-h-11 items-start gap-3 text-sm leading-relaxed"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={accepted} onChange={event => setAccepted(event.target.checked)} disabled={busy || sessionChecking || !promotion.enrollmentEnabled} />Li e aceito o regulamento desta promoção, versão {promotion.version}.</label>
            <Button type="button" className="journey-primary mt-4" disabled={!accepted || busy || sessionChecking || !promotion.enrollmentEnabled} onClick={() => void enroll()}>{busy ? "Confirmando…" : "Confirmar inscrição"}</Button>
            </>}
            {!promotion.enrollmentEnabled && <p>Inscrições indisponíveis no momento.</p>}
          </>}
        {error && <p role="alert" className="journey-feedback">{error}</p>}
      </section>}</div>}
  </section>;
}
