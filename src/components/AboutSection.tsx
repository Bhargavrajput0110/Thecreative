import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { EASE } from '../lib/motion';
import { SectionLabel } from './SectionLabel';
import { Magnetic } from './Magnetic';

interface AboutSectionProps {
  onOpenContact: () => void;
}

const STUDIO_PILLARS = [
  { label: 'Based In', value: 'Vadodara, India' },
  { label: 'Disciplines', value: 'Digital · Influencer · Events' },
  { label: 'Industries', value: 'Cafes, Couture, Fragrance & Florals' },
];

export function AboutSection({ onOpenContact }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="cv-auto border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20 text-[var(--ink-primary)] md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <SectionLabel index="05" title="About" aside="Vadodara, India" />

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Left 6 Columns — Editorial Story & CTA */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="lg:col-span-6"
          >
            <h2 className="font-serif text-[clamp(2.3rem,4.6vw,4.3rem)] font-light leading-[1.02] tracking-[-0.02em] text-[var(--ink-primary)]">
              A creative house rooted in{' '}
              <span className="italic">Vadodara</span>, built for brands people
              talk about.
            </h2>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] md:text-lg">
              The Creative Social House is a multidisciplinary marketing studio
              working at the intersection of editorial direction, motion
              storytelling, creator culture, and live experiences. From
              neighbourhood restrocafes and specialty roasters to couture labels,
              fragrance houses, and floral ateliers — we turn everyday touchpoints
              into lasting cultural presence.
            </p>

            {/* Grounded Studio Facts */}
            <div className="mt-10 grid gap-6 border-y border-[var(--border-subtle)] py-6 sm:grid-cols-3">
              {STUDIO_PILLARS.map((item) => (
                <div key={item.label}>
                  <p className="label text-[var(--ink-muted)]">{item.label}</p>
                  <p className="mt-1.5 text-sm font-medium text-[var(--ink-primary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Clear Primary & Secondary CTAs */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Magnetic strength={0.14}>
                <button
                  type="button"
                  onClick={onOpenContact}
                  data-cursor="INQUIRE"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[var(--inv-bg)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.02]"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </Magnetic>

              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--bg-primary)]"
              >
                Explore Selected Work
              </a>
            </div>
          </motion.div>

          {/* Right 6 Columns — 3-Frame Editorial Studio Contact Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-12 items-start gap-4">
              {/* Primary Portrait */}
              <div className="col-span-7">
                <div className="group aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
                  <img
                    src="/images/about/founder-portrait.jpg"
                    alt="The Creative Social House founder in studio holding campaign folder"
                    loading="lazy"
                    decoding="async"
                    className="media-grade h-full w-full object-cover object-top"
                  />
                </div>
                <p className="label mt-2.5 text-[var(--ink-muted)]">
                  01 / The Creative Social House
                </p>
              </div>

              {/* Right Stacked Studio Pair */}
              <div className="col-span-5 flex flex-col gap-4">
                <div>
                  <div className="group aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
                    <img
                      src="/images/about/studio-flatlay.jpg"
                      alt="Monochrome studio flatlay with campaign sheets, laptop and coffee"
                      loading="lazy"
                      decoding="async"
                      className="media-grade h-full w-full object-cover object-bottom"
                    />
                  </div>
                  <p className="label mt-2 text-[var(--ink-muted)]">
                    02 / Studio Notes
                  </p>
                </div>

                <div>
                  <div className="group aspect-[4/5] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
                    <img
                      src="/images/about/creative-direction.jpg"
                      alt="Creative direction session with laptop in studio"
                      loading="lazy"
                      decoding="async"
                      className="media-grade h-full w-full object-cover object-top"
                    />
                  </div>
                  <p className="label mt-2 text-[var(--ink-muted)]">
                    03 / Direction
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

