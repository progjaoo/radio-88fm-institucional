import {useAccount88} from '@/contexts/Account88Context';
import {account88Api,account88Enabled,Account88Error} from '@/services/account88';
import { useEffect, useId, useState } from "react";
import { ChevronDown, LockKeyhole, Ticket } from 'lucide-react';
import { Link, useSearchParams } from "react-router";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { JourneyLoading, JourneyNav, JourneyPager } from "@/components/promotions/Journey";
import { journeyDate, journeyDeadline, journeyPage } from "@/components/promotions/journey-format";
import { listenerAccount } from "@/services/listener-account";
import { listenerLoginHref } from "@/services/listener-return";
import { subscribeListenerIdentity } from '@/services/listener-identity';
import { registrationNumber } from '@/components/promotions/journey-format';
import { promotionApi, PromotionRequestError, type OwnPromotionEntries, type OwnPromotionEntry } from "@/services/promotion";

const entryLabels = { entered: "Inscrição confirmada", eligible: "Inscrição elegível", withdrawn: "Inscrição retirada", disqualified: "Inscrição não elegível" };
const resultLabels = { provisional: "Seleção provisória", verification: "Em conferência", ready: "Prêmio liberado para retirada", delivered: "Prêmio entregue", replaced: "Seleção substituída", expired: "Prazo de retirada encerrado", impeded: "Retirada indisponível" };

function OwnResult({ entry }: { entry: OwnPromotionEntry }) {
  const result = entry.result;
  if (!result) return <p className="mt-4 text-sm text-muted-foreground">Nenhum resultado individual disponível para esta inscrição. Acompanhe por aqui.</p>;
  return <div className="journey-result">
    <h3>{resultLabels[result.status]}</h3>
    <p>{result.status === 'delivered' ? 'A entrega deste prêmio já foi registrada pela equipe.' : result.selectionKind === "alternate" ? result.prize && !["replaced", "provisional"].includes(result.status) ? `Você foi convocado como suplente da posição ${result.position}. Confira a situação do prêmio abaixo.` : `Você consta como suplente, na posição ${result.position}. Isso não garante um prêmio.` : "Sua inscrição foi selecionada. A entrega depende da conferência das condições do regulamento."}</p>
    {result.prize && <p><strong>Prêmio:</strong> {result.prize.title}</p>}
    {result.prize && result.status === "ready" && <>
      <p><strong>Retirada até:</strong> <time dateTime={result.prize.pickupDeadline}>{journeyDeadline(result.prize.pickupDeadline)}</time></p>
      <p><strong>Local:</strong> {result.prize.pickupLocation}<br />{result.prize.pickupAddress}</p>
      {result.prize.pickupInstructions && <p className="whitespace-pre-wrap">{result.prize.pickupInstructions}</p>}
      <p>{result.prize.allowThirdParty ? "A retirada por terceiro é permitida, com nome e documento do contemplado para conferência pela equipe." : "A retirada deve ser feita pelo próprio contemplado."}</p>
    </>}
    {result.delivery && result.status === "delivered" && <p>Entrega registrada em <time dateTime={result.delivery.deliveredAt}>{journeyDate(result.delivery.deliveredAt)}</time>{result.delivery.recipientKind === "third_party" ? ", por terceiro." : ", ao próprio contemplado."}</p>}
  </div>;
}

function EntryRow({ entry }: { entry: OwnPromotionEntry }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const label = ['withdrawn', 'disqualified'].includes(entry.status) || !entry.result ? entryLabels[entry.status] : resultLabels[entry.result.status];
  return <article className="journey-entry">
    <div className="entry-summary">
      <div className="entry-symbol" aria-hidden="true"><Ticket size={28} /></div>
      <div className="entry-copy"><span className="journey-status">{label}</span><h2>{entry.campaign.title}</h2>
        <div className="entry-meta"><span>Inscrição nº {registrationNumber(entry.registrationNumber)}</span><time dateTime={entry.acceptedAt}>{journeyDate(entry.acceptedAt)}</time></div>
      </div>
      <button type="button" className="entry-toggle" aria-expanded={open} aria-controls={detailId} onClick={() => setOpen(value => !value)}>{entry.result?.status === 'ready' ? 'Ver retirada' : 'Ver detalhes'}<ChevronDown size={18} aria-hidden="true" /></button>
    </div>
    <div id={detailId} hidden={!open} className="entry-details">
      {open && <><OwnResult entry={entry} /><dl><div><dt>Situação da inscrição</dt><dd>{entryLabels[entry.status]}</dd></div><div><dt>Regulamento aceito</dt><dd>Versão {entry.ruleVersion}</dd></div><div><dt>Data da inscrição</dt><dd>{journeyDate(entry.acceptedAt)}</dd></div></dl>
        <details className="journey-receipt"><summary>Referência técnica da inscrição {registrationNumber(entry.registrationNumber)}</summary><code>{entry.receipt}</code><p>Informe esta referência somente à equipe da rádio, se necessário.</p></details></>}
    </div>
  </article>;
}

export default function MyPromotionEntries({embedded=false}:{embedded?:boolean}) {
  const account88=useAccount88();
  const [search, setSearch] = useSearchParams();
  const page = journeyPage(search);
  const [state, setState] = useState<"loading" | "anonymous" | "error" | "ready">("loading");
  const [data, setData] = useState<OwnPromotionEntries | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let generation = 0;
    async function load() {
      const current = ++generation;
      setData(null); setState("loading");
      try {
        if(account88Enabled||account88.identityKey){
          if(account88.state==='loading')return;
          if(account88.state==='error'){setState('error');return;}
          if(account88.state!=='active'||!account88.identityKey){setState('anonymous');return;}
          const token=await account88.getSessionToken();if(!token){setState('anonymous');return;}
          const result=await account88Api.entries(token,page,controller.signal);
          if(!controller.signal.aborted&&current===generation){setData(result);setState('ready');}
          return;
        }
        if(account88.state==='loading')return;
        if(account88.state==='error'){setState('error');return;}
        const session = await listenerAccount.session(controller.signal);
        if (controller.signal.aborted || current !== generation) return;
        if (!session) { setState("anonymous"); return; }
        const result = await promotionApi.entries(page, controller.signal);
        if (!controller.signal.aborted && current === generation) { setData(result); setState("ready"); }
      } catch (error) {
        if (!controller.signal.aborted && current === generation) setState((error instanceof PromotionRequestError||error instanceof Account88Error) && error.status === 401 ? "anonymous" : "error");
      }
    }
    const refresh = () => { if (document.visibilityState === "visible") void load(); };
    const unsubscribe = subscribeListenerIdentity(reason => {
      ++generation; setData(null); setState('anonymous');
      if (reason === 'login') void load();
    });
    void load();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { ++generation; controller.abort(); unsubscribe(); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [page,retry,account88.state,account88.identityKey]);
  return <section className={`journey-shell${embedded?' listener-hub-entries':''}`} aria-labelledby="entries-title">
    <Helmet><title>Minhas inscrições | Rádio 88 FM</title><meta name="robots" content="noindex,nofollow,noarchive" /><meta name="referrer" content="no-referrer" /></Helmet>
    {!embedded&&<JourneyNav />}
    {embedded?<h2 id="entries-title">Minhas inscrições</h2>:<h1 id="entries-title">Minhas inscrições</h1>}
    <p className="journey-intro">Seus números, resultados individuais e orientações de retirada. Esta área é privada.</p>
    {state === "loading" ? <JourneyLoading label="Consultando suas inscrições…" />
      : state === "anonymous" ? <div className="journey-state"><h2>Entre para consultar suas inscrições</h2><p>Use a mesma conta com que participou das promoções.</p><Button asChild className="journey-primary"><Link to={listenerLoginHref("/minhas-inscricoes")}>Entrar na minha conta</Link></Button></div>
      : state === "error" ? <div className="journey-state" role="alert"><h2>Não foi possível consultar suas inscrições</h2><p>Tente novamente. Nenhum dado de inscrição foi alterado.</p><Button type="button" className="journey-primary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button></div>
      : data && !data.data.length ? <div className="journey-state"><h2>{page > 1 ? "Nenhuma inscrição nesta página" : "Você ainda não tem inscrições"}</h2><p>Para participar, escolha uma promoção disponível e confirme o regulamento. Entrar na conta não realiza uma inscrição.</p>{page > 1 ? <Button variant="outline" onClick={() => setSearch({})}>Primeira página</Button> : <Button asChild className="journey-primary"><Link to="/promocoes">Ver promoções</Link></Button>}</div>
      : data && <><div className="journey-list">{data.data.map(entry => <EntryRow entry={entry} key={entry.receipt} />)}</div><p className="entry-privacy"><LockKeyhole size={16} aria-hidden="true" />Somente você e a equipe autorizada da rádio podem consultar estas informações.</p><JourneyPager {...data.pagination} onPage={next => setSearch({ page: String(next) })} /></>}
  </section>;
}
