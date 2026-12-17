import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { CLIENTS, type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset, SHOWREEL_R2_KEY } from '../lib/r2';
import { EASE } from '../lib/motion';
import { Magnetic } from './Magnetic';

interface HeroProps {
  onOpenContact: () => void;
  onSelectClient: (client: ClientWork) => void;
}

const DISCIPLINES = [
  {
    id: 'digital',
    num: '01',
    short: 'Digital',
    label: 'Digital Marketing',
    featuredIdx: 0, // The Brewery
    videoR2Key: 'clients/the-brewery/reel-1.mp4',
  },
  {
    id: 'influencer',
    num: '02',
    short: 'Influencer',
    label: 'Influencer Marketing',
    featuredIdx: 2, // Aticha
    videoR2Key: 'clients/aticha/reel-1.mp4',
  },
  {
    id: 'events',
    num: '03',
    short: 'Events',
    label: 'Event Marketing',
    featuredIdx: 1, // The House of Earthmonk
    videoR2Key: 'clients/the-house-of-earthmonk/reel-1.mp4',
  },
];

function MarqueeClientLogo({
  client,
  onSelect,
}: {
  client: ClientWork;
  onSelect: () => void;
}) {
  const [logoErr, setLogoErr] = useState(false);
  const logoSrc = resolveR2Asset(client.logoR2Key);
  if (!isR2Configured || !logoSrc || logoErr) return null;

  const scale = client.logoScale ?? 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      data-cursor="VIEW"
      className="group mx-2.5 flex h-[76px] w-[176px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 transition-all duration-300 hover:border-[var(--border-strong)] hover:shadow-sm"
    >
      <img
        src={logoSrc}
        alt={client.name}
        onError={() => setLogoErr(true)}
        style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
    </button>
  );
}

export function Hero({ onOpenContact, onSelectClient }: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [reelOpen, setReelOpen] = useState(false);
  const [inlineVideoErr, setInlineVideoErr] = useState(false);
  const [modalVideoErr, setModalVideoErr] = useState(false);

  // Sticky 220vh scroll runway so the reel expands smoothly to full screen
  const runwayRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  // Top hero header glides gently up & fades as the reel takes over the screen
  const headerOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const headerY = useTransform(scrollYProgress, [0, 0.35], [0, -70]);

  // Reel frame expands from centered rounded preview to 100vw x 100svh full screen
  const reelTop = useTransform(scrollYProgress, [0, 0.6], ['53%', '0%']);
  const reelWidth = useTransform(scrollYProgress, [0, 0.6], ['78%', '100%']);
  const reelHeight = useTransform(scrollYProgress, [0, 0.6], ['45%', '100%']);
  const reelRadius = useTransform(scrollYProgress, [0, 0.6], [26, 0]);

  // Cinematic dark scrim + foreground editorial text revealed IN FRONT of full-screen reel
  const scrimOpacity = useTransform(scrollYProgress, [0.15, 0.62], [0.18, 0.56]);
  const overlayTextOpacity = useTransform(scrollYProgress, [0.42, 0.72], [0, 1]);
  const overlayTextY = useTransform(scrollYProgress, [0.42, 0.72], [44, 0]);

  const active = DISCIPLINES[activeIdx];
  const featured = CLIENTS[active.featuredIdx];
  const inlineVideoSrc = resolveR2Asset(active.videoR2Key);
  const showreelSrc = resolveR2Asset(SHOWREEL_R2_KEY);
  const realLogoClients = CLIENTS.filter((c) => c.hasRealLogo);

  const selectDiscipline = (idx: number) => {
    setActiveIdx(idx);
    setInlineVideoErr(false);
  };

  return (
    <section
      id="top"
      className="relative bg-[var(--bg-primary)] text-[var(--ink-primary)]"
    >
      {/* STICKY FULL-SCREEN REEL EXPANSION RUNWAY */}
      <div ref={runwayRef} className="relative h-[225vh]">
        <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center overflow-hidden">
          {/* Initial Centered Editorial Header (fades up on scroll) */}
          <motion.div
            style={{ opacity: headerOpacity, y: headerY }}
            className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-center px-6 pt-24 text-center md:pt-28"
          >
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="label text-[var(--ink-muted)]"
            >
              Digital · Influencer · Event Marketing
            </motion.p>

            <div className="mt-3 overflow-hidden">
              <motion.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1, ease: EASE }}
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="text-[clamp(2.8rem,6.2vw,5.8rem)] font-light leading-[0.94] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                <span className="uppercase">The Creative </span>
                <span className="italic">social house</span>
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
              className="mx-auto mt-3.5 max-w-xl text-[14px] leading-relaxed text-[var(--ink-secondary)] md:text-[16px]"
            >
              Editorial reels, tastemaker campaigns, and sold-out events for
              iconic cafes, couture labels, fragrances, and luxury floral
              ateliers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              <Magnetic strength={0.14}>
                <button
                  type="button"
                  onClick={onOpenContact}
                  data-cursor="INQUIRE"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.02]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={() => setReelOpen(true)}
                data-cursor="REEL"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--bg-secondary)]"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Watch Showreel</span>
              </button>
            </motion.div>
          </motion.div>

          {/* Expanding Full-Screen Auto-Playing Reel */}
          <motion.div
            style={{
              top: reelTop,
              width: reelWidth,
              height: reelHeight,
              borderRadius: reelRadius,
            }}
            className="absolute left-1/2 z-20 -translate-x-1/2 overflow-hidden bg-[#0E0E0E] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.35)]"
          >
            {isR2Configured && inlineVideoSrc && !inlineVideoErr ? (
              <video
                key={inlineVideoSrc}
                src={inlineVideoSrc}
                poster={resolveR2Asset(featured.cover.r2Key)}
                autoPlay
                muted
                loop
                playsInline
                onClick={() => setReelOpen(true)}
                onError={() => setInlineVideoErr(true)}
                data-cursor="PLAY"
                className="h-full w-full cursor-pointer object-cover"
              />
            ) : (
              <img
                src={resolveR2Asset(featured.cover.r2Key)}
                alt={featured.name}
                onClick={() => setReelOpen(true)}
                className="h-full w-full cursor-pointer object-cover"
              />
            )}

            {/* Dynamic dark cinema scrim for crisp white foreground text */}
            <motion.div
              style={{ opacity: scrimOpacity }}
              className="pointer-events-none absolute inset-0 bg-black"
            />

            {/* FOREGROUND TEXT IN FRONT OF THE FULL-SCREEN REEL */}
            <motion.div
              style={{ opacity: overlayTextOpacity, y: overlayTextY }}
              className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center text-white"
            >
              <p className="label text-white/75">
                Digital · Influencer · Event Marketing
              </p>
              <h2
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="mt-4 max-w-5xl text-[clamp(2.8rem,6.8vw,6.4rem)] font-light leading-[0.94] tracking-[-0.025em] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.45)]"
              >
                <span className="uppercase">The Creative </span>
                <span className="italic">social house</span>
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 md:text-lg">
                We craft culture-shaping reels, tastemaker campaigns, and
                unforgettable events for brands people obsess over.
              </p>
              <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#0E0E0E] transition-transform hover:scale-[1.03]"
                >
                  Start a Project
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/30 px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-colors hover:bg-white hover:text-[#0E0E0E]"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Play With Sound
                </button>
              </div>
            </motion.div>

            {/* Bottom Frosted-Glass Discipline & Client Bar Inside Reel */}
            <div className="absolute inset-x-3.5 bottom-3.5 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/45 px-4 py-2.5 text-white backdrop-blur-xl md:inset-x-6 md:bottom-5 md:px-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {DISCIPLINES.map((d, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => selectDiscipline(idx)}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-all ${
                        selected
                          ? 'bg-white text-[#0E0E0E]'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {d.num} {d.short}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectClient(featured)}
                  className="hidden text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:inline"
                >
                  {featured.name} ↗
                </button>
                <button
                  type="button"
                  onClick={() => setReelOpen(true)}
                  aria-label="Open full showreel"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
                >
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Uniform Real Client Logos Marquee right after full-screen reveal */}
      <div className="overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-primary)] py-6">
        <div className="animate-marquee items-center">
          {[...realLogoClients, ...realLogoClients, ...realLogoClients].map(
            (client, idx) => (
              <MarqueeClientLogo
                key={`${client.slug}-${idx}`}
                client={client}
                onSelect={() => onSelectClient(client)}
              />
            )
          )}
        </div>
      </div>

      {/* Full-Screen Showreel Modal (with Sound) */}
      <AnimatePresence>
        {reelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 p-4 md:p-10"
            onClick={() => setReelOpen(false)}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="label mb-4 flex items-center justify-between text-white/60">
                <span>The Creative Social House — Showreel</span>
                <button
                  type="button"
                  onClick={() => setReelOpen(false)}
                  aria-label="Close showreel"
                  className="inline-flex items-center gap-2 text-white transition-opacity hover:opacity-60"
                >
                  Close <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                {isR2Configured && showreelSrc && !modalVideoErr ? (
                  <video
                    src={showreelSrc}
                    controls
                    autoPlay
                    playsInline
                    onError={() => setModalVideoErr(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
                    <p className="text-2xl font-medium">Showreel coming soon</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
