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
    line: 'Editorial social direction & cinema-grade reels.',
    featuredIdx: 0, // The Brewery
    videoR2Key: 'clients/the-brewery/reel-1.mp4',
  },
  {
    id: 'influencer',
    num: '02',
    short: 'Influencer',
    label: 'Influencer Marketing',
    line: 'Handpicked tastemakers across hospitality & luxury.',
    featuredIdx: 2, // Aticha
    videoR2Key: 'clients/aticha/reel-1.mp4',
  },
  {
    id: 'events',
    num: '03',
    short: 'Events',
    label: 'Event Marketing',
    line: 'Sold-out launch nights, supper clubs & pop-ups.',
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

  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const stageScale = useTransform(scrollYProgress, [0, 0.45], [0.95, 1]);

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
      className="relative overflow-hidden bg-[var(--bg-primary)] pt-28 pb-6 text-[var(--ink-primary)] md:pt-32"
    >
      {/* Centered Couture Editorial + Apple Precision Header */}
      <div className="mx-auto max-w-[1160px] px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="label text-[var(--ink-muted)]"
        >
          Digital · Influencer · Event Marketing
        </motion.p>

        <div className="mt-4 overflow-hidden">
          <motion.h1
            initial={{ y: '105%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 1, ease: EASE }}
            style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
            className="text-[clamp(3rem,6.6vw,6.2rem)] font-light leading-[0.94] tracking-[-0.025em] text-[var(--ink-primary)]"
          >
            <span className="uppercase">The Creative </span>
            <span className="italic">social house</span>
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
          className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--ink-secondary)] md:text-[17px]"
        >
          Editorial reels, tastemaker campaigns, and sold-out events for iconic
          cafes, couture labels, fragrances, and luxury floral ateliers.
        </motion.p>

        {/* Crisp Dual CTA Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3.5"
        >
          <Magnetic strength={0.14}>
            <button
              type="button"
              onClick={onOpenContact}
              data-cursor="INQUIRE"
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.02]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </Magnetic>

          <button
            type="button"
            onClick={() => setReelOpen(true)}
            data-cursor="REEL"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--bg-secondary)]"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Watch Showreel</span>
          </button>
        </motion.div>
      </div>

      {/* Centered Widescreen Auto-Playing Cinema Stage */}
      <div ref={stageRef} className="mx-auto mt-10 max-w-[1220px] px-4 md:px-10">
        <motion.div
          style={{ scale: stageScale }}
          className="group relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.3)] md:aspect-[21/9] md:rounded-[28px]"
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

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

          {/* Frosted Glass Discipline & Client Bar Inside Cinema Stage */}
          <div className="absolute inset-x-3.5 bottom-3.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/45 px-4 py-3 text-white backdrop-blur-xl md:inset-x-6 md:bottom-5 md:px-6">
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

      {/* Uniform, Even-Sized Real Client Logos Marquee */}
      <div className="mt-10 overflow-hidden border-t border-[var(--border-subtle)] pt-7 pb-4">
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
