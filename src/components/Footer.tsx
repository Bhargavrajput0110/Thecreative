import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Magnetic } from './Magnetic';
import { EASE } from '../lib/motion';

interface FooterProps {
  onOpenContact: () => void;
}

export function Footer({ onOpenContact }: FooterProps) {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] pt-16 pb-10 text-[var(--ink-primary)] md:pt-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        {/* Oversized Edge-to-Edge Interactive Display Link */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="pb-16 md:pb-24"
        >
          <p className="label mb-4 text-[var(--ink-muted)]">
            Have a launch, cafe, collection, or event coming up?
          </p>
          <Magnetic strength={0.12} className="block">
            <button
              type="button"
              onClick={onOpenContact}
              data-cursor="SAY HI"
              className="group flex w-full items-center justify-between border-b border-[var(--border-subtle)] pb-6 text-left transition-colors hover:border-[var(--border-strong)]"
            >
              <span className="font-serif text-[clamp(3.2rem,11vw,10.5rem)] font-light leading-[0.88] tracking-[-0.04em] text-[var(--ink-primary)] transition-all duration-500 group-hover:italic">
                Let&apos;s Work
              </span>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] transition-all duration-500 group-hover:scale-110 group-hover:bg-[var(--inv-bg)] group-hover:text-[var(--inv-ink)] md:h-24 md:w-24">
                <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 md:h-10 md:w-10" />
              </span>
            </button>
          </Magnetic>
        </motion.div>

        {/* Minimal Monograph Bottom Bar */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <BrandLogo variant="auto" size="sm" />

          <div className="label flex flex-wrap items-center gap-6 text-[var(--ink-secondary)]">
            <a href="#about" className="editorial-link text-[var(--ink-primary)]">
              About
            </a>
            <a href="#work" className="editorial-link text-[var(--ink-primary)]">
              Work
            </a>
            <a href="#motion" className="editorial-link text-[var(--ink-primary)]">
              Motion
            </a>
            <a href="#services" className="editorial-link text-[var(--ink-primary)]">
              Services
            </a>
            <a href="#clients" className="editorial-link text-[var(--ink-primary)]">
              Clients
            </a>
          </div>

          <p className="label text-[var(--ink-muted)]">
            © {new Date().getFullYear()} THE CREATIVE SOCIAL HOUSE · Vadodara, India
          </p>
        </div>
      </div>
    </footer>
  );
}
