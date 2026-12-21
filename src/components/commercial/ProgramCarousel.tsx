import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { formatMinute } from '@/services/programming/ProgrammingProvider';
import type { ProgrammingSnapshot } from '@/services/programming/programming-contract';
import logo from '@/assets/logoheadsvgcolor.svg';

type Program = ProgrammingSnapshot['programs'][number];
export function ProgramCarousel({ programs, slots, onChoose }: { programs: Program[]; slots: ProgrammingSnapshot['slots']; onChoose: (id: string) => void }) {
  const reduced = usePrefersReducedMotion();
  const autoplay = useRef(Autoplay({ delay: 7000, playOnInit: false, stopOnInteraction: true, stopOnMouseEnter: true, stopOnFocusIn: true }));
  const [viewport, api] = useEmblaCarousel({ loop: programs.length > 2, align: 'center', containScroll: false }, [autoplay.current]);
  const [index, setIndex] = useState(0), [playing, setPlaying] = useState(false);
  const region = useRef<HTMLDivElement>(null), requested = useRef(true), inView = useRef(false);
  const syncPlayback = useCallback(() => {
    const allowed = requested.current && !reduced && !document.hidden && inView.current && programs.length > 1;
    if (allowed) autoplay.current.play(); else autoplay.current.stop();
    setPlaying(allowed);
  }, [reduced, programs.length]);
  useEffect(() => {
    if (!api) return;
    const select = () => setIndex(api.selectedScrollSnap());
    const stop = () => { requested.current = false; autoplay.current.stop(); setPlaying(false); };
    api.on('select', select).on('reInit', select).on('pointerDown', stop); select();
    return () => { api.off('select', select).off('reInit', select).off('pointerDown', stop); };
  }, [api]);
  useEffect(() => {
    const playback = autoplay.current;
    const observer = new IntersectionObserver(([entry]) => { inView.current = entry.isIntersecting; syncPlayback(); }, { threshold: .15 });
    if (region.current) observer.observe(region.current);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', syncPlayback); playback.stop(); };
  }, [syncPlayback]);
  const manual = (action: () => void) => { requested.current = false; autoplay.current.stop(); setPlaying(false); action(); };
  return <div className="commercial-carousel" ref={region} role="region" aria-roledescription="carrossel" aria-label="Programas para sua marca"
    onMouseEnter={() => { autoplay.current.stop(); setPlaying(false); }}
    onMouseLeave={syncPlayback}
    onFocusCapture={() => { requested.current = false; autoplay.current.stop(); setPlaying(false); }}>
    <div ref={viewport} className="commercial-carousel-viewport"><div className="commercial-carousel-track">
      {programs.map((program, i) => {
        const schedule = [...new Set(slots.filter(slot => slot.programId === program.id).map(slot => `${formatMinute(slot.startMinute)} às ${formatMinute(slot.endMinute)}`))].join(' · ');
        return <article className="commercial-program" data-selected={i === index} key={program.id} aria-label={`${i + 1} de ${programs.length}`}>
          <div className="commercial-program-image"><img src={program.imageUrl || logo} alt="" width={640} height={360} loading="lazy" draggable={false} /></div>
          <h3>{program.name}</h3><p>{schedule || 'Horários sob consulta'}</p>
          <Button variant="outline" onClick={() => onChoose(program.id)}>Consultar programa</Button>
        </article>;
      })}
    </div></div>
    <div className="commercial-carousel-bottom"><p aria-live="off">{index + 1} de {programs.length} · {programs[index]?.name}</p>
      <div className="commercial-carousel-controls">
        <button type="button" aria-label="Programa anterior" onClick={() => manual(() => api?.scrollPrev())}><ChevronLeft aria-hidden="true" /></button>
        <button type="button" aria-label="Próximo programa" onClick={() => manual(() => api?.scrollNext())}><ChevronRight aria-hidden="true" /></button>
        <button type="button" aria-label={playing ? 'Pausar programas' : 'Reproduzir programas'} aria-pressed={playing} disabled={reduced || programs.length < 2} onClick={() => { requested.current = !playing; syncPlayback(); }}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
      </div>
    </div>
    <div className="commercial-carousel-dots" role="group" aria-label="Escolher programa">{programs.map((program, i) => <button key={program.id} type="button" aria-label={`Mostrar ${program.name}`} aria-current={i === index} onClick={() => manual(() => api?.scrollTo(i))}><span /></button>)}</div>
  </div>;
}
