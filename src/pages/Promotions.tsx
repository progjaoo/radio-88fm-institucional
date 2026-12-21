import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { CalendarDays, ArrowUpRight } from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import { Button } from "@/components/ui/button";
import { JourneyLoading, JourneyNav, JourneyPager } from "@/components/promotions/Journey";
import { journeyDate, journeyPage } from "@/components/promotions/journey-format";
import { promotionApi, type PromotionCatalog } from "@/services/promotion";
import { getRouteSeoConfig } from "@/services/seo/seoConfig";

export default function Promotions() {
  const [search, setSearch] = useSearchParams();
  const page = journeyPage(search);
  const [data, setData] = useState<PromotionCatalog | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setData(null); setError(false);
    promotionApi.catalog(page, controller.signal).then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [page, retry]);
  return <section className="journey-shell" aria-labelledby="promotions-title">
    <SeoHead config={getRouteSeoConfig("/promocoes")} pathname="/promocoes" />
    <JourneyNav />
    <h1 id="promotions-title">Promoções da 88</h1>
    <p className="journey-intro">Escolha uma promoção, confira o regulamento e participe com sua conta de ouvinte.</p>
    {error ? <div className="journey-state" role="alert"><h2>Não foi possível carregar as promoções</h2><p>Confira sua conexão e tente novamente.</p><Button type="button" className="journey-primary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button></div>
      : !data ? <JourneyLoading label="Carregando promoções…" />
      : !data.items.length ? <div className="journey-state"><h2>{page > 1 ? "Nenhuma promoção nesta página" : "Nenhuma promoção disponível agora"}</h2><p>{page > 1 ? "Volte à primeira página para conferir as promoções disponíveis." : "Quando houver uma nova promoção, você poderá consultar o regulamento por aqui. Suas inscrições anteriores continuam na área privada."}</p>{page > 1 ? <Button type="button" variant="outline" onClick={() => setSearch({})}>Primeira página</Button> : <Button asChild className="journey-secondary" variant="outline"><Link to="/minhas-inscricoes">Minhas inscrições</Link></Button>}</div>
      : <><div className="journey-list">{data.items.map(item => <article className="journey-promotion" key={item.slug}>
        <div className="min-w-0"><h2>{item.title}</h2><p className="journey-period"><CalendarDays aria-hidden="true" /><span>Inscrições de <time dateTime={item.startsAt}>{journeyDate(item.startsAt)}</time>{item.endsAt ? <> até <time dateTime={item.endsAt}>{journeyDate(item.endsAt)}</time></> : ", conforme o regulamento"}.</span></p></div>
        <Button asChild className="journey-primary"><Link to={`/promocoes/${item.slug}`} aria-label={`Ver promoção: ${item.title}`}>Ver promoção <ArrowUpRight aria-hidden="true" /></Link></Button>
      </article>)}</div><JourneyPager {...data.pagination} onPage={next => setSearch({ page: String(next) })} /></>}
  </section>;
}
