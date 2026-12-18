import { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, Play, X } from 'lucide-react';
import { CLIENTS, type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset, SHOWREEL_R2_KEY } from '../lib/r2';
import { EASE } from '../lib/motion';
import { Magnetic } from './Magnetic';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface HeroProps {
  onOpenContact: () => void;
  onSelectClient: (client: ClientWork) => void;
  onModalStateChange?: (open: boolean) => void;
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
  decorative = false,
}: {
  client: ClientWork;
  onSelect: () => void;
  decorative?: boolean;
}) {
  const [logoErr, setLogoErr] = useState(false);
  const logoSrc = resolveR2Asset(client.logoR2Key);
  if (!isR2Configured || !logoSrc || logoErr) return null;

  const scale = client.logoScale ?? 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      tabIndex={decorative ? -1 : 0}
      aria-hidden={decorative ? true : undefined}
      data-cursor="VIEW"
      className="group mx-2.5 flex h-[74px] w-[172px] shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#FAF9F6] px-4 py-2.5 transition-all duration-300 hover:border-[var(--border-strong)] hover:shadow-sm"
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

export function Hero({
  onOpenContact,
  onSelectClient,
  onModalStateChange,
}: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [reelOpen, setReelOpen] = useState(false);
  const [overlayInteractive, setOverlayInteractive] = useState(false);
  const [barInteractive, setBarInteractive] = useState(false);
  const [inlineVideoErr, setInlineVideoErr] = useState(false);
  const [modalVideoErr, setModalVideoErr] = useState(false);

  const runwayRef = useRef<HTMLDivElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const isHeroInView = useInView(runwayRef, { margin: '200px 0px 200px 0px' });

  useDialogFocus(reelOpen, modalRef);

  // Pause hero video automatically when scrolled past or when modal is open
  useEffect(() => {
    const vid = inlineVideoRef.current;
    if (!vid) return;
    if (isHeroInView && !reelOpen) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isHeroInView, reelOpen, activeIdx]);

  // Notify App for Lenis scroll-locking + Escape key support for Showreel modal
  useEffect(() => {
    onModalStateChange?.(reelOpen);
    if (!reelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReelOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reelOpen, onModalStateChange]);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  // Gate overlay CTA & bottom bar interactivity so invisible controls aren't in tab order at scroll top
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextOverlay = latest > 0.34;
    const nextBar = latest > 0.14;
    setOverlayInteractive((prev) => (prev === nextOverlay ? prev : nextOverlay));
    setBarInteractive((prev) => (prev === nextBar ? prev : nextBar));
  });

  // Top hero header glides gently up & fades cleanly (overlaps smoothly with overlay text)
  const headerOpacity = useTransform(scrollYProgress, [0, 0.34], [1, 0]);
  const headerY = useTransform(scrollYProgress, [0, 0.34], [0, -64]);

  // 100% GPU-composited transform expansion (ZERO clip-path / border-radius software rasterization!)
  const stageScale = useTransform(scrollYProgress, [0, 0.56], [0.88, 1.03]);
  const stageY = useTransform(scrollYProgress, [0, 0.56], ['40%', '0%']);

  // Scrim + distinct foreground editorial statement over full-screen reel
  const scrimOpacity = useTransform(scrollYProgress, [0.15, 0.58], [0.18, 0.56]);
  const overlayTextOpacity = useTransform(scrollYProgress, [0.28, 0.62], [0, 1]);
  const overlayTextY = useTransform(scrollYProgress, [0.28, 0.62], [36, 0]);
  const barOpacity = useTransform(scrollYProgress, [0.12, 0.42], [0, 1]);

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
      {/* STICKY GPU-COMPOSITED FULL-SCREEN MOTION EXPANSION RUNWAY */}
      <div ref={runwayRef} className="relative h-[185vh]">
        <div className="sticky top-0 flex h-[100svh] w-full flex-col items-center overflow-hidden">
          {/* Initial Centered Editorial Header */}
          <motion.div
            style={{ opacity: headerOpacity, y: headerY }}
            className="relative z-10 mx-auto flex max-w-[1160px] flex-col items-center px-6 pt-24 text-center will-change-transform md:pt-28"
          >
            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1, ease: EASE }}
                className="font-serif text-[clamp(2.5rem,6.4vw,6rem)] font-light uppercase leading-[0.92] tracking-[0.04em] text-[var(--ink-primary)]"
              >
                The Creative
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
              className="label mt-3 text-[10px] leading-relaxed text-[var(--ink-secondary)] sm:text-[11px]"
            >
              <span>Vadodara, India</span>
              <span className="hidden sm:inline"> · </span>
              <br className="sm:hidden" />
              <span>Digital · Influencer · Event Marketing</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
              className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:mt-5"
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
                data-cursor="MOTION"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--bg-secondary)]"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Watch Motion</span>
              </button>
            </motion.div>
          </motion.div>

          {/* Full-Bleed Stage Expanded via Pure GPU transform (zero clip-path software raster!) */}
          <motion.div
            style={{ scale: stageScale, y: stageY }}
            className="absolute inset-0 z-20 origin-center overflow-hidden rounded-2xl bg-[#0E0E0E] will-change-transform"
          >
            {isR2Configured && inlineVideoSrc && !inlineVideoErr ? (
              <video
                ref={inlineVideoRef}
                key={inlineVideoSrc}
                src={inlineVideoSrc}
                poster={resolveR2Asset(featured.cover.r2Key)}
                autoPlay
                muted
                loop
                playsInline
                onError={() => setInlineVideoErr(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={resolveR2Asset(featured.cover.r2Key)}
                alt={featured.name}
                decoding="async"
                className="h-full w-full object-cover"
              />
            )}

            {/* Dynamic dark cinema scrim */}
            <motion.div
              style={{ opacity: scrimOpacity }}
              className="pointer-events-none absolute inset-0 bg-black"
            />
          </motion.div>

          {/* Accessible full-stage trigger + crisp unscaled foreground overlay */}
          <div className="pointer-events-none absolute inset-0 z-30">
            <button
              type="button"
              onClick={() => setReelOpen(true)}
              aria-label="Play full motion film"
              data-cursor="PLAY"
              className={`absolute inset-0 z-[5] cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80 ${
                barInteractive ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
              tabIndex={barInteractive ? 0 : -1}
            />

            {/* FOREGROUND TEXT IN FRONT OF THE FULL-SCREEN MOTION */}
            <motion.div
              style={{ opacity: overlayTextOpacity, y: overlayTextY }}
              className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 pb-16 text-center text-white will-change-transform"
            >
              <h2 className="font-serif text-[clamp(3rem,7.4vw,7rem)] font-light italic leading-[0.92] tracking-[-0.02em] text-white [text-shadow:0_6px_30px_rgba(0,0,0,0.45)]">
                Culture in Motion
              </h2>
              <p className="label mt-4 text-white/80">
                The Creative Social House · Vadodara, India
              </p>
              <div
                className={`mt-7 flex flex-wrap items-center justify-center gap-3 ${
                  overlayInteractive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  tabIndex={overlayInteractive ? 0 : -1}
                  onClick={onOpenContact}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#0E0E0E] transition-transform hover:scale-[1.03]"
                >
                  Start a Project
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>

            {/* Bottom Solid Translucent Discipline Bar (no per-frame video backdrop-blur!) */}
            <motion.div
              style={{ opacity: barOpacity }}
              aria-hidden={!barInteractive}
              className={`absolute inset-x-4 bottom-4 z-20 mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/80 px-4 py-2.5 text-white md:inset-x-8 md:bottom-6 md:px-6 ${
                barInteractive ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                {DISCIPLINES.map((d, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      tabIndex={barInteractive ? 0 : -1}
                      onClick={() => selectDiscipline(idx)}
                      className={`rounded-full px-3.5 py-1.5 text-[11px] font-medium transition-colors ${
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
                  tabIndex={barInteractive ? 0 : -1}
                  onClick={() => onSelectClient(featured)}
                  className="hidden text-xs font-medium text-white/85 underline-offset-4 hover:text-white hover:underline sm:inline"
                >
                  {featured.name} ↗
                </button>
                <button
                  type="button"
                  tabIndex={barInteractive ? 0 : -1}
                  onClick={() => setReelOpen(true)}
                  aria-label="Open full motion film"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105"
                >
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Uniform Real Client Logos Marquee (guarded + duplicate half aria-hidden) */}
      {isR2Configured && realLogoClients.length > 0 && (
        <div className="overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--bg-primary)] py-6">
          <div className="animate-marquee items-center">
            {realLogoClients.map((client) => (
              <MarqueeClientLogo
                key={`a-${client.slug}`}
                client={client}
                onSelect={() => onSelectClient(client)}
              />
            ))}
            {realLogoClients.map((client) => (
              <MarqueeClientLogo
                key={`b-${client.slug}`}
                client={client}
                decorative
                onSelect={() => onSelectClient(client)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Full-Screen Showreel Modal (with Sound + Escape support) */}
      <AnimatePresence>
        {reelOpen && (
          <motion.div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="The Creative Social House Motion Film"
            data-lenis-prevent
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
                <span>The Creative Social House — Motion</span>
                <button
                  type="button"
                  onClick={() => setReelOpen(false)}
                  aria-label="Close motion film"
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
                  <div className="flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center text-white">
                    <p className="font-serif text-3xl font-light italic">
                      Motion film coming soon
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setReelOpen(false);
                        onOpenContact();
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#0E0E0E] transition-transform hover:scale-[1.03]"
                    >
                      Request Private Film
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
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
