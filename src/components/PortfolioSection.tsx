import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import {
  CATEGORIES,
  CLIENTS,
  type ClientCategory,
  type ClientWork,
} from '../data/clients';
import { resolveR2Asset } from '../lib/r2';
import { EASE } from '../lib/motion';

interface PortfolioSectionProps {
  onSelectClient: (client: ClientWork) => void;
}

function CardImage({ client }: { client: ClientWork }) {
  const [errored, setErrored] = useState(false);
  const src = errored
    ? client.cover.fallbackUrl
    : resolveR2Asset(client.cover.r2Key, client.cover.fallbackUrl);

  return (
    <img
      src={src}
      alt={client.name}
      loading="lazy"
      draggable={false}
      onError={() => !errored && setErrored(true)}
      className={`h-full w-full object-cover ${
        client.category === 'Fashion' ? 'object-top' : 'object-center'
      } transition-transform duration-700 ease-out group-hover:scale-105`}
    />
  );
}

/**
 * Apple Product Feature Carousel ("Selected Work.")
 */
export function PortfolioSection({ onSelectClient }: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'All' | ClientCategory>('All');
  const railRef = useRef<HTMLDivElement>(null);

  const realWorkClients = CLIENTS.filter((c) => c.hasRealMedia);
  const filtered =
    activeCategory === 'All'
      ? realWorkClients
      : realWorkClients.filter((c) => c.category === activeCategory);

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 400, behavior: 'smooth' });
  };

  return (
    <section
      id="work"
      className="bg-[var(--bg-primary)] py-24 text-[var(--ink-primary)] md:py-32"
    >
      <div className="mx-auto max-w-[1260px] px-5 md:px-10">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-[var(--ink-secondary)]">
              Selected Work
            </p>
            <h2 className="apple-headline mt-2 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] md:text-6xl">
              Get to know our partners.
            </h2>
          </div>

          {/* Apple Segmented Category Filter */}
          <div className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--bg-secondary)] p-1.5">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'text-[var(--inv-ink)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="appleWorkFilter"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--inv-bg)]"
                    />
                  )}
                  <span className="relative z-10">
                    {cat === 'Cafes & Restrocafes' ? 'Cafes' : cat}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Horizontal Apple Product Cards Carousel */}
      <div
        ref={railRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:gap-6 md:px-[max(2.5rem,calc((100vw-1260px)/2+2.5rem))] [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((client, idx) => (
            <motion.article
              key={client.slug}
              layout
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE }}
              whileHover={{ y: -8 }}
              onClick={() => onSelectClient(client)}
              data-cursor="VIEW"
              className="group relative h-[470px] w-[310px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[#0A0A0A] text-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.3)] sm:w-[350px] md:h-[520px] md:w-[380px]"
            >
              <CardImage client={client} />

              {/* Subtle top & bottom gradient + diagonal glass sheen sweep on hover */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/65" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-full rotate-45 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-1000 group-hover:translate-x-full"
              />

              {/* Top-left Card Headline */}
              <div className="absolute top-6 right-6 left-6">
                <p className="text-xs font-medium text-white/80">
                  {client.category}
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-[-0.025em] md:text-[26px]">
                  {client.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                  {client.headline}
                </p>
              </div>

              {/* Bottom Services Tag + Signature '+' Button (zero fake numbers) */}
              <div className="absolute right-6 bottom-6 left-6 flex items-end justify-between gap-3">
                <p className="text-[11px] font-medium text-white/80">
                  {client.services.join(' · ')}
                </p>

                <span
                  aria-label={`Inspect ${client.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/90 text-black backdrop-blur-md transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110"
                >
                  <Plus className="h-5 w-5" strokeWidth={2.2} />
                </span>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {/* Apple Bottom-Right Circular Carousel Arrows */}
      <div className="mx-auto mt-6 flex max-w-[1260px] justify-end gap-2.5 px-5 md:px-10">
        <button
          type="button"
          onClick={() => scrollRail(-1)}
          aria-label="Scroll left"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollRail(1)}
          aria-label="Scroll right"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-secondary)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
