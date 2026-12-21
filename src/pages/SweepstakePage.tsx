import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { JourneyLoading, JourneyNav } from '@/components/promotions/Journey';
import { sweepstakesApi, SweepstakeRequestError, type SweepstakeDetail } from '@/services/sweepstakes/api';
import { useInitialSweepstakes } from '@/services/sweepstakes/context';
import PromotionEntry from './PromotionEntry';
import NotFound from './NotFound';

function PublishedSweepstake({ slug, legacy = false }: { slug: string; legacy?: boolean }) {
  const seed = useInitialSweepstakes().pages?.[slug];
  const [result, setResult] = useState<{ slug: string; data: SweepstakeDetail | null; error?: number }>({ slug, data: seed ?? null });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    sweepstakesApi.detail(slug, controller.signal).then(data => { if (!controller.signal.aborted) setResult({ slug, data }); })
      .catch(error => { if (!controller.signal.aborted) setResult({ slug, data: null, error: error instanceof SweepstakeRequestError ? error.status : 503 }); });
    return () => controller.abort();
  }, [slug, retry]);
  const current = result.slug === slug ? result : { slug, data: seed ?? null };
  if (current.error === 404) return legacy ? <PromotionEntry /> : <NotFound />;
  if (current.data) {
    if (legacy || current.data.redirectTo || current.data.slug !== slug) return <Navigate replace to={current.data.redirectTo ?? current.data.publicPath} />;
    return <PromotionEntry key={slug} editorial={current.data} />;
  }
  return <section className="journey-shell"><JourneyNav />{current.error ? <div role="alert" className="journey-state"><h1>Sorteio indisponível</h1><p>Confira sua conexão e tente novamente.</p><Button className="journey-primary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</Button><Button asChild variant="outline"><Link to="/sorteios">Ver sorteios</Link></Button></div> : <JourneyLoading label="Carregando sorteio…" />}</section>;
}
export default function SweepstakePage() {
  const { sweepstakePath = '' } = useParams();
  const match = /^sorteio-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(sweepstakePath);
  return match && match[1].length <= 100 ? <PublishedSweepstake slug={match[1]} /> : <NotFound />;
}
export function PromotionAlias() { const { slug = '' } = useParams(); return <PublishedSweepstake slug={slug} legacy />; }
