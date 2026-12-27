import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { useCms } from '../context/CmsContext';
import { SectionLabel } from './SectionLabel';
import { EASE } from '../lib/motion';

interface ReelsShowcaseProps {
  onSelectClient: (client: ClientWork) => void;
}

function ReelCard({
  client,
  index,
  onSelect,
  wasDragged,
}: {
  client: ClientWork;
  index: number;
  onSelect: () => void;
  wasDragged: () => boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoErr, setVideoErr] = useState(false);
  const [playing, setPlaying] = useState(false);

  const reel = client.gallery.find((g) => g.type === 'video') || client.cover;
  const poster = resolveR2Asset(
    client.cover.r2Key,
    reel.posterFallback || client.cover.fallbackUrl
  );
  const videoUrl = reel.type === 'video' ? resolveR2Asset(reel.r2Key) : '';
  const live = isR2Configured && Boolean(videoUrl) && !videoErr;

  const startPreview = () => {
    if (live && videoRef.current) {
      videoRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  const stopPreview = () => {
    if (live && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
    setPlaying(false);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, delay: (index % 4) * 0.06, ease: EASE }}
      className="group w-[260px] shrink-0 snap-start sm:w-[290px] md:w-[310px]"
    >
      <button
        type="button"
        onMouseEnter={startPreview}
        onMouseLeave={stopPreview}
        onFocus={startPreview}
        onBlur={stopPreview}
        onClick={() => {
          if (!wasDragged()) onSelect();
        }}
        data-cursor="PLAY"
        aria-label={`Play ${client.name} motion film`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-primary)]"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] transition-[transform,border-color] duration-300 group-hover:-translate-y-1.5 group-hover:border-[var(--border-strong)]">
          {live ? (
            <video
              ref={videoRef}
              src={videoUrl}
              poster={poster}
              preload="none"
              muted
              loop
              playsInline
              onError={() => setVideoErr(true)}
              className="media-grade h-full w-full object-cover group-hover:scale-[1.04]"
            />
          ) : (
            <img
              src={poster}
              alt={`${client.name} motion`}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="media-grade h-full w-full object-cover group-hover:scale-[1.04]"
            />
          )}

          {/* Pure CSS 60fps Equalizer (no JS animation loop or backdrop-blur over video) */}
          {playing ? (
            <div className="absolute top-3.5 right-3.5 flex h-8 items-end gap-[3px] rounded-full bg-black/75 px-2.5 py-2">
              <span className="animate-eq-bar h-3 w-[2px] rounded-full bg-white" />
              <span
                style={{ animationDelay: '0.15s' }}
                className="animate-eq-bar h-3 w-[2px] rounded-full bg-white"
              />
              <span
                style={{ animationDelay: '0.3s' }}
                className="animate-eq-bar h-3 w-[2px] rounded-full bg-white"
              />
            </div>
          ) : (
            <span
              aria-hidden="true"
              className="absolute right-3.5 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white transition-opacity duration-300 md:opacity-80 md:group-hover:opacity-0"
            >
              <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
            </span>
          )}
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-2xl font-light transition-colors duration-300 group-hover:italic">
            {client.name}
          </h3>
          <span className="label text-[var(--ink-muted)]">{client.index}</span>
        </div>
        <p className="label mt-1 text-[var(--ink-muted)]">{client.category}</p>
      </button>
    </motion.article>
  );
}

/**
 * Spread 03 — Pure Video Reels Deck (strictly clients with real uploaded R2 reels).
 * Disables CSS snap during active drag so drag-scrubbing is buttery smooth.
 */
export function ReelsShowcase({ onSelectClient }: ReelsShowcaseProps) {
  const { cms } = useCms();
  const scroller = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const movedRef = useRef(false);
  const startX = useRef(0);
  const startLeft = useRef(0);
  const rafScrollRef = useRef<number | null>(null);
  const boundsRafRef = useRef<number | null>(null);
  const targetLeftRef = useRef(0);

  const videoClients = cms.clients.filter(
    (c) => c.hasRealMedia && c.gallery.some((g) => g.type === 'video')
  );

  const syncBounds = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scheduleSyncBounds = useCallback(() => {
    if (boundsRafRef.current !== null) return;
    boundsRafRef.current = requestAnimationFrame(() => {
      boundsRafRef.current = null;
      syncBounds();
    });
  }, [syncBounds]);

  const stopDragging = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    if (scroller.current) {
      scroller.current.classList.remove('snap-none');
      scroller.current.classList.add('snap-x');
    }
  }, []);

  useEffect(() => {
    syncBounds();
    window.addEventListener('resize', syncBounds);

    const onWindowMove = (e: MouseEvent) => {
      if (!dragging.current || !scroller.current) return;
      const delta = e.pageX - startX.current;
      if (Math.abs(delta) > 6) movedRef.current = true;
      targetLeftRef.current = startLeft.current - delta * 1.25;
      if (rafScrollRef.current === null) {
        rafScrollRef.current = requestAnimationFrame(() => {
          if (dragging.current && scroller.current) {
            scroller.current.scrollLeft = targetLeftRef.current;
          }
          rafScrollRef.current = null;
        });
      }
    };

    window.addEventListener('mousemove', onWindowMove, { passive: true });
    window.addEventListener('mouseup', stopDragging, { passive: true });

    return () => {
      window.removeEventListener('resize', syncBounds);
      window.removeEventListener('mousemove', onWindowMove);
      window.removeEventListener('mouseup', stopDragging);
      if (rafScrollRef.current !== null) cancelAnimationFrame(rafScrollRef.current);
      if (boundsRafRef.current !== null) cancelAnimationFrame(boundsRafRef.current);
    };
  }, [syncBounds, stopDragging]);

  const step = (dir: -1 | 1) =>
    scroller.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });

  return (
    <section
      id="motion"
      className="cv-auto bg-[var(--bg-secondary)] py-20 text-[var(--ink-primary)] md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel
          index="03"
          title="Motion"
          aside={`${String(videoClients.length).padStart(2, '0')} Motion Films`}
        />

        <div className="mt-10 mb-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-serif text-[clamp(2.2rem,4.6vw,4.4rem)] font-light leading-[1.02] tracking-[-0.02em]">
            Motion made to <span className="italic">stop</span> the scroll.
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!canPrev}
              onClick={() => step(-1)}
              aria-label="Previous motion films"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink-primary)]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              disabled={!canNext}
              onClick={() => step(1)}
              aria-label="Next motion films"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink-primary)]"
            >
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={scheduleSyncBounds}
        onMouseDown={(e) => {
          if (!scroller.current) return;
          dragging.current = true;
          scroller.current.classList.remove('snap-x');
          scroller.current.classList.add('snap-none');
          movedRef.current = false;
          startX.current = e.pageX;
          startLeft.current = scroller.current.scrollLeft;
        }}
        style={{ scrollbarWidth: 'none' }}
        className="flex snap-x cursor-grab gap-6 overflow-x-auto px-6 pb-4 select-none active:cursor-grabbing md:gap-9 md:px-[max(3.5rem,calc((100vw-1440px)/2+3.5rem))] [&::-webkit-scrollbar]:hidden"
      >
        {videoClients.map((client, idx) => (
          <ReelCard
            key={client.slug}
            client={client}
            index={idx}
            wasDragged={() => movedRef.current}
            onSelect={() => onSelectClient(client)}
          />
        ))}
      </div>
    </section>
  );
}
