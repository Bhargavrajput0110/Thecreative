import { motion } from 'framer-motion';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Magnetic } from './Magnetic';
import { EASE } from '../lib/motion';

interface FooterProps {
  onOpenContact: (note?: string, service?: string) => void;
}

const DISCIPLINES = [
  'Digital Marketing',
  'Influencer Marketing',
  'Event Marketing',
];

const SECTORS = [
  'Cafes & Restrocafes',
  'Couture & Fashion',
  'Fragrance Houses',
  'Luxury Florists',
];

export function Footer({ onOpenContact }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] pt-20 pb-10 text-[var(--ink-primary)] md:pt-28">
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        {/* Oversized Full-Width Interactive Display CTA */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="pb-16 md:pb-20"
        >
          <p className="label mb-4 text-[var(--ink-muted)]">
            Have a launch, cafe, collection, or event coming up?
          </p>
          <button
            type="button"
            onClick={() => onOpenContact()}
            data-cursor="SAY HI"
            className="group flex w-full items-center justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 text-left transition-colors duration-300 hover:border-[var(--border-strong)]"
          >
            <span className="font-serif text-[clamp(3.2rem,10.5vw,9.8rem)] font-light leading-[0.88] tracking-[-0.04em] text-[var(--ink-primary)] transition-all duration-500 group-hover:italic">
              Let&apos;s Work
            </span>
            <Magnetic strength={0.18}>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-500 group-hover:scale-110 group-hover:bg-[var(--inv-bg)] group-hover:text-[var(--inv-ink)] md:h-24 md:w-24">
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 md:h-10 md:w-10" />
              </span>
            </Magnetic>
          </button>
        </motion.div>

        {/* Proper Multi-Column Editorial Footer */}
        <div className="grid gap-12 border-b border-[var(--border-subtle)] pb-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Brand Identity & CTA */}
          <div className="lg:col-span-4">
            <a href="#top" aria-label="Back to top" className="inline-block">
              <BrandLogo variant="auto" size="sm" />
            </a>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
              A creative &amp; marketing house crafting editorial motion,
              tastemaker campaigns, and unforgettable brand experiences from
              Vadodara, India.
            </p>
            <button
              type="button"
              onClick={() => onOpenContact()}
              data-cursor="INQUIRE"
              className="group mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--inv-bg)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.02]"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>

          {/* Column 2: Disciplines */}
          <div className="lg:col-span-3">
            <p className="label text-[var(--ink-muted)]">Disciplines</p>
            <ul className="mt-4 space-y-3">
              {DISCIPLINES.map((service) => (
                <li key={service}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenContact(
                        `Interested in ${service} for our brand.`,
                        service
                      )
                    }
                    className="editorial-link text-sm text-[var(--ink-primary)] transition-colors hover:text-[var(--ink-secondary)]"
                  >
                    {service}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Sectors */}
          <div className="lg:col-span-2">
            <p className="label text-[var(--ink-muted)]">Sectors</p>
            <ul className="mt-4 space-y-3 text-sm text-[var(--ink-secondary)]">
              {SECTORS.map((sector) => (
                <li key={sector}>{sector}</li>
              ))}
            </ul>
          </div>

          {/* Column 4: Studio Location, Direct Contact & Back to Top */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-3 lg:items-end lg:text-right">
            <div>
              <p className="label text-[var(--ink-muted)]">Studio</p>
              <p className="mt-4 text-sm font-medium text-[var(--ink-primary)]">
                Vadodara, Gujarat, India
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                Mon – Sat · By Appointment
              </p>
              <div className="mt-4 flex flex-col gap-1.5 text-sm lg:items-end">
                <a
                  href="tel:+918460820501"
                  className="editorial-link w-fit text-[var(--ink-primary)] transition-colors hover:text-[var(--ink-secondary)]"
                >
                  +91 84608 20501
                </a>
                <a
                  href="mailto:thecreativesocial01@gmail.com"
                  className="editorial-link w-fit text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  thecreativesocial01@gmail.com
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="group inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-strong)] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-primary)] transition-colors duration-300 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        {/* Clean Bottom Copyright Bar (No repeated navbar strip) */}
        <div className="label flex flex-col items-start justify-between gap-3 pt-7 text-[var(--ink-muted)] sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} THE CREATIVE SOCIAL HOUSE</span>
          <span>Vadodara, India</span>
        </div>
      </div>
    </footer>
  );
}
