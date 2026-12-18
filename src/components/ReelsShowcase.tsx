import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { CLIENTS, type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { SectionLabel } from './SectionLabel';
import { EASE } from '../lib/motion';
import { TiltCard } from './TiltCard';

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
      className="group w-[250px] shrink-0 snap-start sm:w-[275px] md:w-[295px]"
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
        aria-label={`Play ${client.name} reel`}
        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-primary)]"
      >
        <TiltCard maxTilt={5}>
          <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] transition-colors duration-400 group-hover:border-[var(--border-strong)]">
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
                alt={`${client.name} reel`}
                loading="lazy"
                draggable={false}
                className="media-grade h-full w-full object-cover group-hover:scale-[1.04]"
              />
            )}

            {/* Mobile/touch Play indicator; switches to GPU scaleY equalizer while playing */}
            {playing ? (
              <div className="absolute top-3.5 right-3.5 flex h-8 items-end gap-[3px] rounded-full bg-black/60 px-2.5 py-2 backdrop-blur-md">
                {[0, 0.14, 0.28].map((delay, i) => (
                  <motion.span
                    key={i}
                    animate={{ scaleY: [0.3, 1, 0.4] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.7,
                      delay,
                      ease: 'easeInOut',
                    }}
                    className="h-3 w-[2px] origin-bottom rounded-full bg-white will-change-transform"
                  />
                ))}
              </div>
            ) : (
              live && (
                <span
                  aria-hidden="true"
                  className="absolute right-3.5 bottom-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md md:opacity-80 md:group-hover:opacity-0"
                >
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-white" />
                </span>
              )
            )}
          </div>
        </TiltCard>

        <div className="mt-4 flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-2xl font-light transition-all duration-400 group-hover:italic">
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
 * Spread 03 — Smooth 9:16 Reels Deck with lazy video loading (`preload="none"`)
 * and guarded drag-to-scroll (never triggers accidental modal opens).
 */
export function ReelsShowcase({ onSelectClient }: ReelsShowcaseProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const movedRef = useRef(false);
  const startX = useRef(0);
  const startLeft = useRef(0);
  const rafScrollRef = useRef<number | null>(null);
  const targetLeftRef = useRef(0);

  const step = (dir: -1 | 1) =>
    scroller.current?.scrollBy({ left: dir * 330, behavior: 'smooth' });

  return (
    <section
      id="reels"
      className="bg-[var(--bg-secondary)] py-24 text-[var(--ink-primary)] md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel index="03" title="Motion" aside="Drag or click to explore" />

        <div className="mt-10 mb-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-serif text-[clamp(2.2rem,4.6vw,4.4rem)] font-light leading-[1.02] tracking-[-0.02em]">
            Reels made to <span className="italic">stop</span> the scroll.
          </h2>
          <div className="flex gap-2">
            {[-1, 1].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => step(dir as -1 | 1)}
                aria-label={dir < 0 ? 'Previous reels' : 'Next reels'}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] transition-colors duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
              >
                {dir < 0 ? (
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={scroller}
        onMouseDown={(e) => {
          if (!scroller.current) return;
          dragging.current = true;
          movedRef.current = false;
          startX.current = e.pageX;
          startLeft.current = scroller.current.scrollLeft;
        }}
        onMouseMove={(e) => {
          if (!dragging.current || !scroller.current) return;
          const delta = e.pageX - startX.current;
          if (Math.abs(delta) > 6) movedRef.current = true;
          targetLeftRef.current = startLeft.current - delta * 1.25;
          if (!rafScrollRef.current) {
            rafScrollRef.current = requestAnimationFrame(() => {
              if (scroller.current) {
                scroller.current.scrollLeft = targetLeftRef.current;
              }
              rafScrollRef.current = null;
            });
          }
        }}
        onMouseUp={() => {
          dragging.current = false;
        }}
        onMouseLeave={() => {
          dragging.current = false;
        }}
        style={{ scrollbarWidth: 'none' }}
        className="flex cursor-grab snap-x gap-6 overflow-x-auto px-6 pb-4 select-none active:cursor-grabbing md:gap-9 md:px-[max(3.5rem,calc((100vw-1440px)/2+3.5rem))] [&::-webkit-scrollbar]:hidden"
      >
        {CLIENTS.filter((c) => c.hasRealMedia).map((client, idx) => (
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
