import { useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { resolveR2Asset } from '../lib/r2';
import { EASE } from '../lib/motion';
import { SectionLabel } from './SectionLabel';

const CHAPTERS = [
  {
    id: 'hospitality',
    num: '01',
    label: 'Cafes & Restrocafes',
    quote: 'Friday pours and morning rituals, turned into city-wide waitlists.',
    stat: 'Hospitality',
    image: resolveR2Asset('clients/the-brewery/cover.jpg'),
  },
  {
    id: 'creators',
    num: '02',
    label: 'Creator & Lifestyle',
    quote: 'Sun-drenched tables, tastemaker shoots and golden-hour reels that build waitlists.',
    stat: 'Influencer',
    image: resolveR2Asset('clients/the-house-of-earthmonk/cover.jpg'),
  },
  {
    id: 'luxury',
    num: '03',
    label: 'Fragrance & Luxury',
    quote: 'Sculptural studio lookbooks and high-fashion campaigns framed like a Parisian maison.',
    stat: 'Editorial',
    image: resolveR2Asset('clients/kraya/cover.jpg'),
  },
];

/**
 * Spread 01 — Editorial Practice with Apple iPhone-style scroll-scrubbed
 * expansion (scale + border-radius morph from rounded stage to full-width cinema).
 */
export function CinemaReelSpread() {
  const ref = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const scale = useTransform(scrollYProgress, [0.04, 0.42], [0.92, 1]);
  const radius = useTransform(scrollYProgress, [0.04, 0.42], [24, 16]);
  const innerScale = useTransform(scrollYProgress, [0, 1], [1.14, 1]);

  const active = CHAPTERS[idx];

  return (
    <section
      id="cinema"
      ref={ref}
      className="bg-[var(--bg-primary)] py-24 text-[var(--ink-primary)] md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel index="01" title="Practice" aside="Three worlds, one house" />

        <h2 className="mt-10 max-w-4xl font-serif text-[clamp(2.2rem,4.6vw,4.4rem)] font-light leading-[1.02] tracking-[-0.02em]">
          We don&apos;t just post content — we choreograph{' '}
          <span className="italic">desire</span>, footfall and word of mouth.
        </h2>

        {/* Scroll-expanding bordered cinema viewport */}
        <motion.div
          style={{ scale, borderRadius: radius }}
          className="mt-12 aspect-[16/10] w-full origin-center overflow-hidden border border-[var(--border-subtle)] bg-[#0E0E0E] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.22)] md:mt-16 md:aspect-[21/9]"
        >
          <motion.div style={{ scale: innerScale }} className="h-full w-full">
            <AnimatePresence mode="wait">
              <motion.img
                key={active.id}
                src={active.image}
                alt={active.label}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: EASE }}
                className="media-grade is-active h-full w-full object-cover object-center"
              />
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Editorial chapter index */}
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
          {CHAPTERS.map((ch, i) => {
            const selected = i === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onMouseEnter={() => setIdx(i)}
                onClick={() => setIdx(i)}
                className="group relative pt-6 text-left"
              >
                <span className="absolute inset-x-0 top-0 h-px bg-[var(--border-subtle)]" />
                <motion.span
                  initial={false}
                  animate={{ scaleX: selected ? 1 : 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                  className="absolute inset-x-0 top-0 h-px origin-left bg-[var(--ink-primary)]"
                />
                <div className="label flex justify-between text-[var(--ink-muted)]">
                  <span>{ch.num}</span>
                  <span>{ch.stat}</span>
                </div>
                <p
                  className={`mt-5 font-serif text-[28px] font-light leading-tight transition-colors duration-500 ${
                    selected
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {ch.label}
                </p>
                <p
                  className={`mt-3 max-w-xs text-[14px] leading-relaxed transition-opacity duration-500 ${
                    selected ? 'opacity-100' : 'opacity-50'
                  } text-[var(--ink-secondary)]`}
                >
                  {ch.quote}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
