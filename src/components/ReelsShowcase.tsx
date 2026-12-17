import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
}: {
  client: ClientWork;
  index: number;
  onSelect: () => void;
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

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, delay: (index % 4) * 0.06, ease: EASE }}
      onMouseEnter={() => {
        if (live) {
          videoRef.current?.play().catch(() => {});
          setPlaying(true);
        }
      }}
      onMouseLeave={() => {
        if (live && videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
        }
        setPlaying(false);
      }}
      onClick={onSelect}
      data-cursor="PLAY"
      className="group w-[250px] shrink-0 snap-start cursor-pointer sm:w-[275px] md:w-[295px]"
    >
      <TiltCard maxTilt={6}>
        {/* Clean frameless 9:16 editorial media card with subtle 3D tilt + live equalizer */}
        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.3)] transition-colors duration-500 group-hover:border-[var(--border-strong)]">
          {live ? (
            <video
              ref={videoRef}
              src={videoUrl}
              poster={poster}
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

          {/* Subtle Live Equalizer Indicator when reel is playing on hover */}
          {playing && (
            <div className="absolute top-3.5 right-3.5 flex items-end gap-[3px] rounded-full bg-black/60 px-2.5 py-2 backdrop-blur-md">
              {[0, 0.15, 0.3].map((delay, i) => (
                <motion.span
                  key={i}
                  animate={{ height: ['4px', '12px', '5px'] }}
                  transition={{ repeat: Infinity, duration: 0.7, delay, ease: 'easeInOut' }}
                  className="w-[2px] rounded-full bg-white"
                />
              ))}
            </div>
          )}
        </div>
      </TiltCard>

      {/* Crisp monograph caption underneath (zero fake numbers) */}
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-2xl font-light transition-all duration-500 group-hover:italic">
          {client.name}
        </h3>
        <span className="label text-[var(--ink-muted)]">{client.index}</span>
      </div>
      <p className="label mt-1 text-[var(--ink-muted)]">
        {client.category}
      </p>
    </motion.article>
  );
}

/**
 * Spread 03 — Clean Frameless Editorial Motion Archive (9:16 Reels).
 */
export function ReelsShowcase({ onSelectClient }: ReelsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startLeft = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const trackY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  const step = (dir: -1 | 1) =>
    scroller.current?.scrollBy({ left: dir * 330, behavior: 'smooth' });

  return (
    <section
      id="reels"
      ref={sectionRef}
      className="bg-[var(--bg-secondary)] py-24 text-[var(--ink-primary)] md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel index="03" title="Motion" aside="Drag to explore" />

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
                aria-label={dir < 0 ? 'Previous' : 'Next'}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] transition-colors duration-500 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
              >
                {dir < 0 ? (
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
                ) : (
                  <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        ref={scroller}
        onMouseDown={(e) => {
          if (!scroller.current) return;
          dragging.current = true;
          startX.current = e.pageX;
          startLeft.current = scroller.current.scrollLeft;
        }}
        onMouseMove={(e) => {
          if (!dragging.current || !scroller.current) return;
          e.preventDefault();
          scroller.current.scrollLeft =
            startLeft.current - (e.pageX - startX.current) * 1.3;
        }}
        onMouseUp={() => (dragging.current = false)}
        onMouseLeave={() => (dragging.current = false)}
        style={{ y: trackY, scrollbarWidth: 'none' }}
        className="flex cursor-grab snap-x gap-6 overflow-x-auto px-6 pb-4 select-none active:cursor-grabbing md:gap-9 md:px-14 [&::-webkit-scrollbar]:hidden"
      >
        {CLIENTS.filter((c) => c.hasRealMedia).map((client, idx) => (
          <ReelCard
            key={client.slug}
            client={client}
            index={idx}
            onSelect={() => onSelectClient(client)}
          />
        ))}
      </motion.div>
    </section>
  );
}
