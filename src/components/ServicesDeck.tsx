import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Plus, Minus } from 'lucide-react';
import { CLIENTS, SERVICES, type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { EASE } from '../lib/motion';
import { TiltCard } from './TiltCard';
import { SectionLabel } from './SectionLabel';

interface ServicesDeckProps {
  onOpenContact: () => void;
  onSelectClient: (client: ClientWork) => void;
}

const SERVICE_VISUALS = [
  {
    src: resolveR2Asset('clients/the-brewery/graphic-4.jpg'),
    clientName: 'The Brewery',
    caption: 'Editorial Content & Visual Direction',
  },
  {
    src: resolveR2Asset('clients/aticha/cover.jpg'),
    clientName: 'Aticha',
    caption: 'Creator Casting & Tastemaker Campaigns',
  },
  {
    src: resolveR2Asset('clients/kraya/cover.jpg'),
    clientName: 'Kraya',
    caption: 'Launch Experiences & Event Storytelling',
  },
];

function MinimalClientLogo({
  client,
  onSelect,
}: {
  client: ClientWork;
  onSelect: () => void;
}) {
  const [err, setErr] = useState(false);
  const src = resolveR2Asset(client.logoR2Key);
  const showPng = isR2Configured && Boolean(src) && !err;
  const scale = client.logoScale ?? 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      data-cursor="OPEN"
      className="group flex h-[104px] w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white px-5 py-3 transition-all duration-400 hover:border-[var(--border-strong)] sm:h-[116px] sm:px-6 sm:py-3.5"
    >
      {showPng ? (
        <img
          src={src}
          alt={client.name}
          onError={() => setErr(true)}
          style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
          className="h-full w-full object-contain transition-transform duration-400 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center leading-none">
          <span className="font-serif text-[26px] font-medium leading-[0.95] tracking-tight text-[#0E0E0E] opacity-85 transition-all duration-400 group-hover:italic group-hover:opacity-100 sm:text-[30px]">
            {client.name}
          </span>
          <span className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[#737373]">
            {client.logoSubtitle}
          </span>
        </div>
      )}
    </button>
  );
}

/**
 * Spread 04 — Clean Bordered Interactive Disciplines Deck + Real Client Logos.
 */
export function ServicesDeck({
  onOpenContact,
  onSelectClient,
}: ServicesDeckProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const activeService = SERVICES[activeIdx];
  const activeVisual = SERVICE_VISUALS[activeIdx];

  return (
    <>
      <section
        id="services"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-24 text-[var(--ink-primary)] md:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <SectionLabel index="04" title="Disciplines" aside="Three core pillars" />

          {/* Header Row */}
          <div className="mt-10 mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="font-serif text-[clamp(2.2rem,4.6vw,4.4rem)] font-light leading-[1.02] tracking-[-0.02em] text-[var(--ink-primary)]">
              What we <span className="italic">craft.</span>
            </h2>

            <button
              type="button"
              onClick={onOpenContact}
              data-cursor="PROPOSAL"
              className="group inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-all duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
            >
              <span>Request Custom Proposal</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Interactive Bordered Split Architecture */}
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* LEFT 7 COLUMNS — Crisp Bordered Interactive Discipline Cards */}
            <div className="space-y-4 lg:col-span-7">
              {SERVICES.map((service, idx) => {
                const isOpen = activeIdx === idx;
                return (
                  <motion.div
                    key={service.number}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE }}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    data-cursor="EXPLORE"
                    className={`group relative cursor-pointer overflow-hidden rounded-2xl border transition-all duration-500 ${
                      isOpen
                        ? 'border-[var(--border-strong)] bg-[var(--bg-secondary)] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {/* Animated active left accent bar */}
                    <motion.span
                      aria-hidden="true"
                      initial={false}
                      animate={{ scaleY: isOpen ? 1 : 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="absolute top-0 bottom-0 left-0 w-[3px] origin-top bg-[var(--ink-primary)]"
                    />

                    <div className="p-6 md:p-8">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-baseline gap-4 md:gap-6">
                          <span className="inline-flex h-7 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[11px] font-medium tabular-nums text-[var(--ink-muted)]">
                            {service.number}
                          </span>
                          <h3
                            style={{
                              fontFamily: '"Cormorant Garamond", Georgia, serif',
                            }}
                            className={`text-3xl font-light tracking-[-0.02em] transition-all duration-400 md:text-5xl ${
                              isOpen
                                ? 'italic text-[var(--ink-primary)]'
                                : 'text-[var(--ink-primary)] group-hover:translate-x-1'
                            }`}
                          >
                            {service.title}
                          </h3>
                        </div>

                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-400 ${
                            isOpen
                              ? 'border-[var(--border-strong)] bg-[var(--inv-bg)] text-[var(--inv-ink)]'
                              : 'border-[var(--border-subtle)] text-[var(--ink-primary)] group-hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {isOpen ? (
                            <Minus className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </span>
                      </div>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <div className="mt-6 border-t border-[var(--border-subtle)] pt-6">
                              <p className="text-base font-medium leading-snug text-[var(--ink-primary)] md:text-lg">
                                {service.tagline}
                              </p>
                              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                                {service.description}
                              </p>

                              {/* Staggered Bordered Deliverable Pills */}
                              <div className="mt-5 flex flex-wrap gap-2">
                                {service.deliverables.map((item, dIdx) => (
                                  <motion.span
                                    key={item}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      duration: 0.35,
                                      delay: dIdx * 0.045,
                                      ease: EASE,
                                    }}
                                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--ink-primary)]"
                                  >
                                    {item}
                                  </motion.span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* RIGHT 5 COLUMNS — Sticky Bordered 3D-Tilt Interactive Visual Stage */}
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <TiltCard maxTilt={6}>
                <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-3 shadow-[0_24px_65px_-24px_rgba(0,0,0,0.22)]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#0E0E0E]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeVisual.src}
                        src={activeVisual.src}
                        alt={activeService.title}
                        initial={{
                          opacity: 0,
                          scale: 1.09,
                          clipPath: 'inset(12% 0% 0% 0%)',
                        }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                        }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.65, ease: EASE }}
                        className="h-full w-full object-cover object-top"
                      />
                    </AnimatePresence>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                    {/* Top Index Pill */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.16em] text-white/85">
                      <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 backdrop-blur-md">
                        {activeService.number} / 03
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 backdrop-blur-md">
                        {activeVisual.clientName}
                      </span>
                    </div>

                    {/* Bottom Stage Caption + CTA */}
                    <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 text-white">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-white/70">
                          {activeService.title}
                        </p>
                        <p className="mt-1 text-base font-medium leading-snug">
                          {activeVisual.caption}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenContact}
                        aria-label={`Inquire about ${activeService.title}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#0E0E0E] transition-transform duration-300 hover:scale-110"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>
          </div>
        </div>
      </section>

      {/* Spread 05 — Single Clean Row of Unique Real Client Logos */}
      <section
        id="clients"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <div className="label mb-10 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5 text-[var(--ink-muted)]">
            <span>
              <span className="text-[var(--ink-primary)]">(05)</span>
              <span className="ml-3">Client Roster</span>
            </span>
            <span className="hidden sm:inline">
              Cafes, Couture, Fragrance &amp; Florals
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CLIENTS.filter((c) => c.hasRealLogo).map((client) => (
              <MinimalClientLogo
                key={client.slug}
                client={client}
                onSelect={() => onSelectClient(client)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
