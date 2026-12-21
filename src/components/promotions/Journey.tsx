import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import "./journey.css";

export function JourneyNav() {
  return <nav className="journey-nav" aria-label="Área do ouvinte">
    <Link to="/area-do-ouvinte?section=entries">Minhas inscrições</Link>
  </nav>;
}

export function JourneyLoading({ label }: { label: string }) {
  return <div role="status" className="journey-loading"><span className="sr-only">{label}</span>
    {[0, 1, 2].map(i => <div key={i} aria-hidden="true" className="space-y-3 py-6"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-10 w-36" /></div>)}
  </div>;
}

export function JourneyPager({ page, totalPages, total, onPage, numbered = false }: { page: number; totalPages: number; total: number; onPage: (page: number) => void; numbered?: boolean }) {
  if (!totalPages) return null;
  return <nav className="journey-pager" aria-label="Paginação">
    <p className="text-sm text-muted-foreground">Página {page} de {totalPages} <span className="sr-only">em {total} registros</span></p>
    <div className="flex gap-2"><Button type="button" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Anterior</Button>
      {numbered && Array.from(new Set([1, ...Array.from({ length: 3 }, (_, i) => page + i - 1), totalPages])).filter(n => n >= 1 && n <= totalPages).sort((a,b) => a-b).map((n, i, pages) => <span className="journey-page-number" key={n}>{i > 0 && n - pages[i - 1] > 1 && <span aria-hidden="true">…</span>}<Button type="button" variant={n === page ? 'default' : 'ghost'} aria-label={`Página ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>{n}</Button></span>)}
      <Button type="button" variant="outline" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Próxima</Button></div>
  </nav>;
}

