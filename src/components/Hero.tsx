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
    label: 'Digital Marketing',
    short: 'Digital',
    line: 'Editorial social direction, cinema-grade reels and acquisition funnels built for cultural longevity.',
    featuredIdx: 0, // The Brewery
    secondaryIdx: 3, // Kraya
    videoR2Key: 'clients/the-brewery/reel-1.mp4',
  },
  {
    id: 'influencer',
    num: '02',
    label: 'Influencer Marketing',
    short: 'Influencer',
    line: 'Bespoke tastemaker casting across hospitality, couture and lifestyle — curated for genuine desire.',
    featuredIdx: 2, // Aticha
    secondaryIdx: 1, // Earthmonk
    videoR2Key: 'clients/aticha/reel-1.mp4',
  },
  {
    id: 'events',
    num: '03',
    label: 'Event Marketing',
    short: 'Events',
    line: 'Supper clubs, launch nights and sculptural pop-ups choreographed to live on every feed.',
    featuredIdx: 1, // The House of Earthmonk
    secondaryIdx: 4, // Firangii Gujarati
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
  const showLogo = isR2Configured && Boolean(logoSrc) && !logoErr;
  const scale = client.logoScale ?? 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      data-cursor="VIEW"
      className="group flex items-center whitespace-nowrap px-6"
    >
      {showLogo ? (
        <span className="inline-flex h-12 w-[150px] items-center justify-center overflow-hidden rounded-lg transition-transform duration-300 group-hover:scale-105">
          <img
            src={logoSrc}
            alt={client.name}
            onError={() => setLogoErr(true)}
            style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
            className="h-full w-full object-contain"
          />
        </span>
      ) : (
        <span className="inline-flex h-12 min-w-[130px] items-center justify-center font-serif text-xl italic text-[var(--ink-primary)] opacity-75 transition-opacity duration-400 group-hover:opacity-100 md:text-2xl">
          {client.name}
        </span>
      )}
      <span className="ml-12 h-px w-5 bg-[var(--border-strong)]" />
    </button>
  );
}

export function Hero({ onOpenContact, onSelectClient }: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [reelOpen, setReelOpen] = useState(false);
  const [inlineVideoErr, setInlineVideoErr] = useState(false);
  const [modalVideoErr, setModalVideoErr] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mainCardY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const sideCardY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%']);

  const active = DISCIPLINES[activeIdx];
  const featured = CLIENTS[active.featuredIdx];
  const secondary = CLIENTS[active.secondaryIdx];
  const inlineVideoSrc = resolveR2Asset(active.videoR2Key);
  const showreelSrc = resolveR2Asset(SHOWREEL_R2_KEY);

  const selectDiscipline = (idx: number) => {
    setActiveIdx(idx);
    setInlineVideoErr(false);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[var(--bg-primary)] pt-24 text-[var(--ink-primary)] md:pt-28"
    >
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 items-center px-6 py-8 md:px-12 lg:py-10">
        <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* LEFT 7 COLUMNS — Crisp Proportioned Editorial Composition */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="label text-[var(--ink-muted)]"
            >
              Digital · Influencer · Event Marketing
            </motion.p>

            <div className="mt-5 overflow-hidden">
              <motion.h1
                initial={{ y: '105%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 1, ease: EASE }}
                style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                className="text-[clamp(3.1rem,6.4vw,6.2rem)] font-light leading-[0.94] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                <span className="block uppercase">The Creative</span>
                <span className="block italic">social house</span>
              </motion.h1>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.18, ease: EASE }}
              className="mt-6 max-w-lg text-[15px] leading-[1.65] text-[var(--ink-secondary)] md:text-[16px]"
            >
              We craft editorial reels, tastemaker campaigns, and sold-out
              events for iconic cafes, couture houses, fragrances, and luxury
              floral ateliers.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.28, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Magnetic strength={0.16}>
                <button
                  type="button"
                  onClick={onOpenContact}
                  data-cursor="INQUIRE"
                  className="group inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.02]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={() => setReelOpen(true)}
                data-cursor="REEL"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--bg-secondary)]"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Full Showreel</span>
              </button>
            </motion.div>

            {/* Interactive Discipline Selector */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
              className="mt-10 border-t border-[var(--border-subtle)] pt-6"
            >
              <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
                {DISCIPLINES.map((d, idx) => {
                  const selected = idx === activeIdx;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onMouseEnter={() => selectDiscipline(idx)}
                      onClick={() => selectDiscipline(idx)}
                      className={`label relative pb-2 transition-colors duration-400 ${
                        selected
                          ? 'text-[var(--ink-primary)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span className="mr-1.5 opacity-50">{d.num}</span>
                      {d.short}
                      {selected && (
                        <motion.span
                          layoutId="heroDisciplineLine"
                          transition={{ duration: 0.5, ease: EASE }}
                          className="absolute inset-x-0 bottom-0 h-px bg-[var(--ink-primary)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="mt-3 max-w-md text-[13px] leading-relaxed text-[var(--ink-secondary)]"
                >
                  {active.line}
                </motion.p>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* RIGHT 5 COLUMNS — Proportioned Portrait 9:16 Auto-Playing Reel + Editorial Accent Still */}
          <div className="relative flex items-center justify-center lg:col-span-5 lg:justify-end">
            <div className="relative flex items-end gap-4">
              {/* Secondary Floating Editorial Photo (Kraya / Earthmonk / Firangii) */}
              <motion.div
                style={{ y: sideCardY }}
                onClick={() => onSelectClient(secondary)}
                data-cursor="OPEN"
                className="group relative mb-8 hidden w-[155px] shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-xl xl:block"
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={secondary.slug}
                      src={resolveR2Asset(secondary.cover.r2Key)}
                      alt={secondary.name}
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.65, ease: EASE }}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </AnimatePresence>
                </div>
                <div className="bg-[var(--bg-primary)] px-3 py-2 text-[10px] font-medium text-[var(--ink-primary)]">
                  {secondary.name}
                </div>
              </motion.div>

              {/* Main Portrait Auto-Playing Reel Card (Matches native 9:16 vertical video!) */}
              <motion.div
                style={{ y: mainCardY }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.15, ease: EASE }}
                className="w-full max-w-[310px] sm:max-w-[330px]"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setReelOpen(true)}
                  onKeyDown={(e) => e.key === 'Enter' && setReelOpen(true)}
                  data-cursor="PLAY"
                  className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_28px_70px_-24px_rgba(0,0,0,0.32)]"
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
                      onError={() => setInlineVideoErr(true)}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <img
                      src={resolveR2Asset(featured.cover.r2Key)}
                      alt={featured.name}
                      className="h-full w-full object-cover"
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

                  <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between text-white">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-white/70">
                        {featured.category}
                      </p>
                      <p className="text-sm font-medium">{featured.name}</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Real Client Logos Marquee */}
      <div className="overflow-hidden border-t border-[var(--border-subtle)] py-4">
        <div className="animate-marquee items-center">
          {[...CLIENTS, ...CLIENTS].map((client, idx) => (
            <MarqueeClientLogo
              key={`${client.slug}-${idx}`}
              client={client}
              onSelect={() => onSelectClient(client)}
            />
          ))}
        </div>
      </div>

      {/* Full-Screen Showreel Modal */}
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
