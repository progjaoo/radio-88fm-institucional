import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Helmet } from 'react-helmet-async';
import { SITE_ORIGIN } from '@/config/site';
import { Button } from '@/components/ui/button';
import { JourneyLoading, JourneyNav, JourneyPager } from '@/components/promotions/Journey';
import { useCatalogPagination } from '@/components/promotions/useCatalogPagination';
import ProgramRail from '@/components/programming/ProgramRail';
import './Sweepstakes.css';
import { SweepstakeImage } from '@/components/promotions/SweepstakeImage';
import { entriesStateSchema, sweepstakesApi, sweepstakeLabels, type SweepstakeCatalog, type SweepstakeState } from '@/services/sweepstakes/api';
import { useInitialSweepstakes } from '@/services/sweepstakes/context';

export default function Sweepstakes() {
  const [search, setSearch] = useSearchParams();
  const { page, size, batchPage, batchOffset, resizeFocus } = useCatalogPagination();
  const title = useRef<HTMLHeadingElement>(null);
  const focusAfterLoad = useRef(false);
  const state = entriesStateSchema.safeParse(search.get('state')); const filter = state.success ? state.data : undefined;
  const seed = useInitialSweepstakes().catalog;
  const key = `${batchPage}:${filter ?? ''}`;
  const [result, setResult] = useState<{ key: string; data: SweepstakeCatalog | null }>({ key, data: seed?.pagination.page === batchPage && !filter ? seed : null });
  const [error, setError] = useState(false); const [retry, setRetry] = useState(0);
  const data = result.key === key ? result.data : null;
  useEffect(() => {
    const controller = new AbortController(); setError(false);
    sweepstakesApi.catalog(batchPage, filter, controller.signal).then(value => { if (!controller.signal.aborted) setResult({ key, data: value }); })
      .catch(() => { if (!controller.signal.aborted) { setResult({ key, data: null }); setError(true); } });
    return () => controller.abort();
  }, [batchPage, filter, key, retry]);
  useEffect(() => {
    if (data && focusAfterLoad.current) { title.current?.focus({ preventScroll: true }); title.current?.scrollIntoView?.({ block: 'start' }); focusAfterLoad.current = false; }
    const resizeTarget = resizeFocus.current;
    if (data && resizeTarget && page === resizeTarget.page) {
      const link = document.querySelector<HTMLAnchorElement>(`[data-catalog-index="${resizeTarget.index}"] a`);
      (link ?? title.current)?.focus({ preventScroll: true }); resizeFocus.current = null;
    }
  }, [data, page, size, resizeFocus]);
  const visibleItems = data?.items.slice(batchOffset, batchOffset + size) ?? [];
  function changePage(nextPage: number) {
    focusAfterLoad.current = true;
    setSearch({ ...(filter ? { state: filter } : {}), page: String(nextPage) });
  }
  function select(value?: SweepstakeState) { setSearch(value ? { state: value } : {}); }
  return <section className="journey-shell sweepstakes-page" aria-labelledby="sweepstakes-title">
    <Helmet><title>Sorteios da 88 | Rádio 88 FM</title><meta name="description" content="Confira os sorteios publicados da Rádio 88 FM, seus prêmios e regulamentos." /><link rel="canonical" href={`${SITE_ORIGIN}/sorteios`} /><meta name="robots" content="index,follow" /></Helmet>
    <JourneyNav /><h1 id="sweepstakes-title" ref={title} tabIndex={-1}>Sorteios da 88</h1><p className="journey-intro">Confira os sorteios publicados e acompanhe suas inscrições em um só lugar.</p>
    <div className="sweepstake-toolbar"><div className="sweepstake-filters" role="group" aria-label="Situação dos sorteios">{[[undefined, 'Todos'], ['open', 'Ativos'], ['upcoming', 'Em breve'], ['paused', 'Pausados'], ['closed', 'Encerrados']].map(([value, label]) => <Button key={label} type="button" variant="ghost" aria-pressed={filter === value} onClick={() => select(value as SweepstakeState | undefined)}>{label}</Button>)}</div>{data && <p className="sweepstake-total" aria-live="polite">{data.pagination.total} {data.pagination.total === 1 ? "sorteio" : "sorteios"}</p>}</div>
    {error ? <div role="alert" className="journey-state"><h2>Não foi possível carregar os sorteios</h2><p>Confira sua conexão e tente novamente.</p><Button className="journey-primary" onClick={() => setRetry(n => n + 1)}>Tentar novamente</Button></div>
      : !data ? <JourneyLoading label="Carregando sorteios…" /> : !visibleItems.length ? <div className="journey-state"><h2>{page > 1 ? 'Nenhum sorteio nesta página' : `Nenhum sorteio disponível ${filter ? 'neste filtro' : 'agora'}`}</h2><p>Suas inscrições anteriores continuam na área privada.</p>{page > 1 && <Button variant="outline" onClick={() => changePage(1)}>Primeira página</Button>}<Button asChild variant="outline"><Link to="/minhas-inscricoes">Minhas inscrições</Link></Button></div>
      : <><ProgramRail key={key + ":" + page} day="sorteios" labels={{ region: "Sorteios disponíveis", list: "Lista de sorteios", hint: "Deslize para ver os sorteios", previous: "Sorteio anterior", next: "Próximo sorteio" }} cards={visibleItems.map((item, index) => ({ id: item.slug, content: <article className="sweepstake-catalog-item program-card" data-catalog-index={(page - 1) * size + index} key={item.slug}>
        {item.cover ? <SweepstakeImage media={item.cover} priority={index === 0} /> : <div className="sweepstake-cover sweepstake-cover-empty" aria-hidden="true" />}<div className="sweepstake-card-copy"><p><span className="journey-status" data-state={item.entriesState}>{sweepstakeLabels[item.entriesState]}</span></p><h2>{item.title}</h2>{item.summary && <p className="sweepstake-card-summary">{item.summary}</p>}
        <Button asChild className="journey-secondary" variant="outline"><Link to={item.publicPath} aria-label={`Ver sorteio: ${item.title}`}>Ver sorteio<span aria-hidden="true">→</span></Link></Button>
      </div></article> }))} /><JourneyPager page={page} total={data.pagination.total} totalPages={Math.ceil(data.pagination.total / size)} onPage={changePage} numbered /></>}
  </section>;
}
