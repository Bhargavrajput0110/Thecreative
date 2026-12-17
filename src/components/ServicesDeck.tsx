import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CLIENTS, SERVICES, type ClientWork } from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { EASE } from '../lib/motion';

interface ServicesDeckProps {
  onOpenContact: () => void;
  onSelectClient: (client: ClientWork) => void;
}

const SERVICE_PHOTOS = [
  resolveR2Asset('clients/the-brewery/graphic-4.jpg'),
  resolveR2Asset('clients/aticha/cover.jpg'),
  resolveR2Asset('clients/kraya/cover.jpg'),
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
 * Spread 04 — Giant Swiss Typographic Services + Borderless Client Roster.
 */
export function ServicesDeck({
  onOpenContact,
  onSelectClient,
}: ServicesDeckProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(0);

  return (
    <>
      <section id="services" className="bg-[var(--bg-primary)] py-24 md:py-36">
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <div className="label mb-10 flex items-center justify-between text-[var(--ink-secondary)]">
            <span>(04)&nbsp;&nbsp;Disciplines</span>
            <button
              type="button"
              onClick={onOpenContact}
              className="editorial-link text-[var(--ink-primary)]"
            >
              Request Custom Proposal ↗
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {SERVICES.map((service, idx) => {
              const isOpen = hoveredIdx === idx;
              return (
                <div
                  key={service.number}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(isOpen ? null : idx)}
                  data-cursor="EXPLORE"
                  className="group relative cursor-pointer py-9 transition-colors duration-500 md:py-12"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
                    <div className="flex items-baseline gap-6 md:gap-12">
                      <span className="text-[11px] font-light tabular-nums tracking-[0.16em] text-[var(--ink-muted)]">
                        {service.number}
                      </span>
                      <h2 className="font-serif text-[clamp(2.4rem,6vw,5.8rem)] font-light leading-[0.94] tracking-[-0.03em] text-[var(--ink-primary)] transition-all duration-500 group-hover:italic">
                        {service.title}
                      </h2>
                    </div>

                    <div className="label flex items-center gap-4 text-[var(--ink-secondary)]">
                      <ArrowUpRight className="h-5 w-5 text-[var(--ink-primary)] transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.55, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="grid items-center gap-8 pt-8 md:pl-20 lg:grid-cols-12">
                          <div className="lg:col-span-6">
                            <p className="font-serif text-2xl italic text-[var(--ink-primary)] md:text-3xl">
                              &ldquo;{service.tagline}&rdquo;
                            </p>
                            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)]">
                              {service.description}
                            </p>
                            <p className="label mt-5 text-[var(--ink-primary)]">
                              {service.deliverables.join('  ·  ')}
                            </p>
                          </div>

                          <div className="hidden lg:col-span-6 lg:flex lg:justify-end">
                            <motion.div
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6, ease: EASE }}
                              className="h-52 w-72 overflow-hidden bg-[#0A0A0A]"
                            >
                              <img
                                src={SERVICE_PHOTOS[idx]}
                                alt={service.title}
                                className="media-grade is-active h-full w-full object-cover object-top"
                              />
                            </motion.div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Single Clean Row of Unique Real Client Logos */}
      <section
        id="clients"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-16 md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 md:px-14">
          <p className="label mb-10 text-center text-[var(--ink-muted)]">
            Trusted by Cafes, Couture &amp; Luxury Ateliers
          </p>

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
