import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Moon, Sun, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Magnetic } from './Magnetic';
import { useTheme } from '../context/ThemeContext';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface NavbarProps {
  onOpenContact: () => void;
  onMenuStateChange?: (open: boolean) => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about', count: '01' },
  { label: 'Work', href: '#work', count: '05' },
  { label: 'Motion', href: '#motion', count: '03' },
  { label: 'Services', href: '#services', count: '03' },
  { label: 'Clients', href: '#clients', count: '06' },
];

export function Navbar({ onOpenContact, onMenuStateChange }: NavbarProps) {
  const { mode, istTimeLabel, triggerThemeChange } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useDialogFocus(menuOpen, menuRef);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    onMenuStateChange?.(menuOpen);
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, onMenuStateChange]);

  const handleToggleMode = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerThemeChange(
      mode === 'day' ? 'night' : 'day',
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      true
    );
  };

  return (
    <>
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-50 px-4 pt-4 md:px-8 md:pt-5">
        <div
          className={`pointer-events-auto mx-auto flex max-w-[1400px] items-center justify-between rounded-full border pl-5 pr-2 backdrop-blur-xl backdrop-saturate-[1.6] transition-[padding,background-color,border-color,box-shadow] duration-500 md:pl-6 ${scrolled ? 'py-1.5' : 'py-2'
            } ${mode === 'day'
              ? 'border-black/[0.06] bg-[#FAF9F6]/60 shadow-[0_8px_32px_-16px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.8)]'
              : 'border-white/[0.08] bg-[#0B0B0A]/55 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)]'
            }`}
        >
          <a href="#top" className="flex items-center pl-1" aria-label="Home">
            <BrandLogo variant="auto" size="sm" />
          </a>

          <nav className="hidden items-center md:flex md:gap-6 lg:gap-9">
            {NAV_LINKS.map((item) => (
              <Magnetic key={item.label} strength={0.18}>
                <a
                  href={item.href}
                  className="label editorial-link text-[var(--ink-primary)]"
                >
                  {item.label}
                </a>
              </Magnetic>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-4">
            <button
              type="button"
              onClick={handleToggleMode}
              data-cursor={mode === 'day' ? 'NIGHT' : 'DAY'}
              aria-label={`Switch to ${mode === 'day' ? 'night' : 'day'} theme`}
              title="Switch theme"
              className="label inline-flex items-center gap-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              {mode === 'day' ? (
                <Sun className="h-3 w-3" strokeWidth={1.5} />
              ) : (
                <Moon className="h-3 w-3" strokeWidth={1.5} />
              )}
              <span className="hidden tabular-nums lg:inline">{istTimeLabel}</span>
            </button>

            <Magnetic strength={0.14}>
              <button
                type="button"
                onClick={onOpenContact}
                data-cursor="TALK"
                className="group hidden h-10 items-center gap-1.5 rounded-full bg-[var(--inv-bg)] px-5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-transform duration-300 hover:scale-[1.03] sm:inline-flex"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={0.2}>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                data-cursor="MENU"
                className="inline-flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full border border-[var(--border-strong)] bg-transparent transition-all duration-300 hover:scale-105 hover:bg-[var(--inv-bg)] hover:text-[var(--inv-ink)]"
              >
                <span className="h-px w-4 bg-current" />
                <span className="h-px w-4 bg-current" />
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      {/* Full-Screen Portal Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation menu"
            data-lenis-prevent
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[140] flex flex-col justify-between overflow-y-auto bg-[#080808] px-6 py-6 text-white md:px-12 md:py-8"
          >
            <div className="flex items-center justify-between">
              <BrandLogo variant="on-dark" size="sm" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mx-auto grid w-full max-w-[1440px] gap-12 md:grid-cols-12 md:items-end">
              <div className="md:col-span-8">
                <p className="label mb-6 text-white/60">Navigation Index</p>
                <ul className="divide-y divide-white/15 border-y border-white/15">
                  {NAV_LINKS.map((item, idx) => (
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.12 + idx * 0.06,
                        duration: 0.5,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <a
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline justify-between py-4 transition-all duration-300 hover:pl-5 md:py-5"
                      >
                        <span className="font-serif text-4xl font-light tracking-tight transition-transform duration-300 group-hover:italic md:text-6xl">
                          {item.label}
                        </span>
                        <span className="flex items-center gap-3 text-xs tracking-[0.16em] text-white/50 group-hover:text-white">
                          <span>/{item.count}</span>
                          <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between gap-8 md:col-span-4 md:pl-8">
                <div>
                  <p className="label mb-2 text-white/60">Studio</p>
                  <p className="text-sm leading-relaxed text-white/80">
                    Vadodara, India
                    <br />
                    Digital · Influencer · Event Marketing
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenContact();
                  }}
                  className="inline-flex w-fit items-center gap-3 rounded-full bg-white px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#0A0A0A] transition-transform hover:scale-[1.03]"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="label flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-white/60">
              <span>© {new Date().getFullYear()} THE CREATIVE SOCIAL HOUSE</span>
              <span>Vadodara, India</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
