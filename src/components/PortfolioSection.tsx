import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import {
  type ClientCategory,
  type ClientWork,
} from '../data/clients';
import { isR2Configured, resolveR2Asset } from '../lib/r2';
import { useCms } from '../context/CmsContext';
import { EASE } from '../lib/motion';
import { SectionLabel } from './SectionLabel';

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
      decoding="async"
      draggable={false}
      onError={() => !errored && setErrored(true)}
      className={`media-grade h-full w-full object-cover ${
        client.category === 'Fashion' ? 'object-top' : 'object-center'
      } group-hover:scale-105`}
    />
  );
}

function ClientLogoTile({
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
      className="group flex h-[104px] w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#FAF9F6] px-5 py-3 transition-colors duration-300 hover:border-[var(--border-strong)] sm:h-[116px] sm:px-6 sm:py-3.5"
    >
      {showPng ? (
        <img
          src={src}
          alt={client.name}
          loading="lazy"
          decoding="async"
          onError={() => setErr(true)}
          style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center leading-none">
          <span className="font-serif text-[26px] font-normal leading-[0.95] tracking-tight text-[#0E0E0E] opacity-85 transition-all duration-300 group-hover:italic group-hover:opacity-100 sm:text-[30px]">
            {client.name}
          </span>
          <span className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.22em] text-[#66635C]">
            {client.logoSubtitle}
          </span>
        </div>
      )}
    </button>
  );
}

/**
 * Spread 02 — Unified Work & Clients Showcase.
 * Clean single scrim, boundary-aware Prev/Next buttons, plus merged Client Roster below.
 */
export function PortfolioSection({ onSelectClient }: PortfolioSectionProps) {
  const { cms } = useCms();
  const [activeCategory, setActiveCategory] = useState<'All' | ClientCategory>('All');
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const railRef = useRef<HTMLDivElement>(null);
  const boundsRafRef = useRef<number | null>(null);

  const realWorkClients = cms.clients.filter((c) => c.hasRealMedia);
  const availableCategories: Array<'All' | ClientCategory> = [
    'All',
    ...Array.from(new Set(realWorkClients.map((c) => c.category))),
  ];

  const filtered =
    activeCategory === 'All'
      ? realWorkClients
      : realWorkClients.filter((c) => c.category === activeCategory);

  const syncScrollBounds = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scheduleSyncBounds = useCallback(() => {
    if (boundsRafRef.current !== null) return;
    boundsRafRef.current = requestAnimationFrame(() => {
      boundsRafRef.current = null;
      syncScrollBounds();
    });
  }, [syncScrollBounds]);

  useEffect(() => {
    syncScrollBounds();
    window.addEventListener('resize', syncScrollBounds);
    return () => {
      window.removeEventListener('resize', syncScrollBounds);
      if (boundsRafRef.current !== null) cancelAnimationFrame(boundsRafRef.current);
    };
  }, [filtered.length, syncScrollBounds]);

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 390, behavior: 'smooth' });
  };

  return (
    <section
      id="work"
      className="cv-auto bg-[var(--bg-primary)] py-20 text-[var(--ink-primary)] md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel
          index="02"
          title="Work & Clients"
          aside={`${String(realWorkClients.length).padStart(2, '0')} Featured Campaigns`}
        />

        <div className="mt-10 mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="font-serif text-[clamp(2.2rem,4.6vw,4.4rem)] font-light leading-[1.02] tracking-[-0.02em]">
            Stories we&apos;ve <span className="italic">shaped.</span>
          </h2>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex flex-wrap gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1">
              {availableCategories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setActiveCategory(cat);
                      if (railRef.current) railRef.current.scrollLeft = 0;
                    }}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'text-[var(--inv-ink)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workCategoryFilter"
                        transition={{ duration: 0.4, ease: EASE }}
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

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => scrollRail(-1)}
                aria-label="Scroll left"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink-primary)] transition-all duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink-primary)]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => scrollRail(1)}
                aria-label="Scroll right"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--ink-primary)] transition-all duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[var(--ink-primary)]"
              >
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Showcase Carousel */}
      <div
        ref={railRef}
        onScroll={scheduleSyncBounds}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:gap-7 md:px-[max(3.5rem,calc((100vw-1440px)/2+3.5rem))] [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        {filtered.map((client, idx) => (
          <motion.article
            key={`${activeCategory}-${client.slug}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: idx * 0.05, ease: EASE }}
            className="group relative h-[460px] w-[305px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0E0E0E] text-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.28)] transition-transform duration-500 hover:-translate-y-1.5 sm:w-[345px] md:h-[510px] md:w-[375px]"
          >
            <button
              type="button"
              onClick={() => onSelectClient(client)}
              data-cursor="VIEW"
              aria-label={`Open ${client.name} case study`}
              className="relative block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <CardImage client={client} />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/75" />

              <div className="absolute top-6 right-6 left-6">
                <p className="label text-white/75">{client.category}</p>
                <h3 className="mt-1.5 font-serif text-3xl font-light tracking-[-0.01em] md:text-[34px]">
                  {client.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/80">
                  {client.headline}
                </p>
              </div>

              <div className="absolute right-6 bottom-6 left-6 flex items-end justify-between gap-3">
                <p className="text-[11px] font-medium text-white/80">
                  {client.services.join(' · ')}
                </p>

                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#0E0E0E] transition-transform duration-300 group-hover:rotate-90 group-hover:scale-110"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                </span>
              </div>
            </button>
          </motion.article>
        ))}
      </div>
      {/* Merged Client Roster */}
      <div
        id="clients"
        className="mx-auto mt-16 max-w-[1440px] px-6 md:mt-20 md:px-14"
      >
        <div className="border-t border-[var(--border-subtle)] pt-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <p className="label text-[var(--ink-muted)]">Client Roster</p>
            <p className="label text-[var(--ink-muted)]">
              Cafes, Couture, Fragrance &amp; Florals
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {cms.clients.filter((c) => c.hasRealLogo).map((client) => (
              <ClientLogoTile
                key={client.slug}
                client={client}
                onSelect={() => onSelectClient(client)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
