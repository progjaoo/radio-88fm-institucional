import type { SweepstakeMedia } from '@/services/sweepstakes/api';
export function SweepstakeImage({ media, priority = false, gallery = false }: { media: SweepstakeMedia | null; priority?: boolean; gallery?: boolean }) {
  if (!media) return null;
  const variants = [...media.variants].sort((a, b) => a.width - b.width);
  return <img className={gallery ? 'sweepstake-gallery-image' : 'sweepstake-cover'} src={media.url} alt={media.altText} width={media.width} height={media.height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" srcSet={variants.length ? variants.map(image => `${image.url} ${image.width}w`).join(', ') : undefined} sizes={gallery ? '(max-width: 767px) 100vw, 600px' : '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 600px'} style={{ objectPosition: `${media.focalX * 100}% ${media.focalY * 100}%` }} />;
}
