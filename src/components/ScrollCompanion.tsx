import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from 'framer-motion';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { EASE } from '../lib/motion';

interface ScrollCompanionProps {
  onOpenContact: () => void;
  hidden?: boolean;
}

const CHAPTERS = [
  { id: 'cinema', num: '01', label: 'Practice' },
  { id: 'work', num: '02', label: 'Work & Clients' },
  { id: 'motion', num: '03', label: 'Motion' },
  { id: 'services', num: '04', label: 'Services' },
  { id: 'about', num: '05', label: 'About' },
] as const;

const RING_R = 19;

/**
 * Scroll-reactive Editorial Companion Dock.
 * Glides in once the user scrolls past the Hero top, tracks active chapter via
 * IntersectionObserver, fills a live 60fps SVG progress ring, and expands on
 * hover/click into an interactive chapter scrubber + quick project trigger.
 */
export function ScrollCompanion({
  onOpenContact,
  hidden = false,
}: ScrollCompanionProps) {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [activeId, setActiveId] = useState<string>('cinema');
  const [atBottom, setAtBottom] = useState(false);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const show = latest > 260;
    setVisible((prev) => (prev === show ? prev : show));
    if (!show) setExpanded(false);
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nearEnd = latest > 0.92;
    setAtBottom((prev) => (prev === nearEnd ? prev : nearEnd));
  });

  // Track active section with IntersectionObserver (zero scroll layout reads)
  useEffect(() => {
    const elements = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (intersecting[0]?.target.id) {
          setActiveId(intersecting[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.2, 0.5, 0.8] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const activeChapter =
    CHAPTERS.find((c) => c.id === activeId) || CHAPTERS[0];

  const jumpTo = (id: string) => {
    setExpanded(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    setExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const shouldShow = visible && !hidden;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.aside
          aria-label="Scroll chapter navigator"
          initial={{ opacity: 0, x: 28, scale: 0.92 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 24, scale: 0.92 }}
          transition={{ duration: 0.45, ease: EASE }}
          onMouseEnter={() => setExpanded(true)}
          onMouseLeave={() => setExpanded(false)}
          className="fixed right-4 bottom-5 z-40 flex flex-col items-end md:top-1/2 md:right-6 md:bottom-auto md:-translate-y-1/2"
        >
          {/* Expandable Interactive Chapter Panel */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, x: 14, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 10, scale: 0.96 }}
                transition={{ duration: 0.28, ease: EASE }}
                className="mb-3 w-52 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-primary)]/92 p-3 text-[var(--ink-primary)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.28)] backdrop-blur-xl"
              >
                <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                  <span className="label text-[var(--ink-muted)]">Index</span>
                  <span className="label tabular-nums text-[var(--ink-muted)]">
                    {activeChapter.num} / 05
                  </span>
                </div>

                <nav className="space-y-0.5">
                  {CHAPTERS.map((ch) => {
                    const isActive = ch.id === activeId;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => jumpTo(ch.id)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[var(--inv-bg)] font-medium text-[var(--inv-ink)]'
                            : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span>{ch.label}</span>
                        <span className="text-[10px] tabular-nums opacity-70">
                          {ch.num}
                        </span>
                      </button>
                    );
                  })}
                </nav>

                <div className="mt-2.5 flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setExpanded(false);
                      onOpenContact();
                    }}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--inv-bg)] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--inv-ink)] transition-opacity hover:opacity-85"
                  >
                    <span>Inquire</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToTop}
                    aria-label="Scroll to top"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Scroll-Reactive Radial Ring Trigger */}
          <button
            type="button"
            onClick={() => (atBottom ? scrollToTop() : setExpanded((v) => !v))}
            aria-expanded={expanded}
            aria-label={
              atBottom
                ? 'Back to top'
                : `Current section ${activeChapter.num} ${activeChapter.label}. Toggle chapter navigator`
            }
            data-cursor={atBottom ? 'TOP' : activeChapter.num}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 text-[var(--ink-primary)] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.28)] backdrop-blur-xl transition-transform duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink-primary)]"
          >
            {/* Live 60fps SVG Scroll Progress Ring */}
            <svg
              viewBox="0 0 44 44"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            >
              <circle
                cx="22"
                cy="22"
                r={RING_R}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.5"
              />
              <motion.circle
                cx="22"
                cy="22"
                r={RING_R}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                style={{ pathLength: smoothProgress }}
              />
            </svg>

            {/* Live Chapter Number or Top Arrow */}
            <AnimatePresence mode="wait" initial={false}>
              {atBottom ? (
                <motion.span
                  key="top"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="relative z-10"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                </motion.span>
              ) : (
                <motion.span
                  key={activeChapter.num}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="relative z-10 font-sans text-[11px] font-semibold tabular-nums tracking-[0.04em]"
                >
                  {activeChapter.num}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Subtle Vertical Chapter Ticks (desktop visual cue) */}
          <div
            aria-hidden="true"
            className="mt-2.5 hidden flex-col items-center gap-1.5 pr-[21px] md:flex"
          >
            {CHAPTERS.map((ch) => {
              const isActive = ch.id === activeId;
              return (
                <span
                  key={ch.id}
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'h-4 w-[3px] bg-[var(--ink-primary)]'
                      : 'h-1.5 w-[3px] bg-[var(--ink-muted)]/40'
                  }`}
                />
              );
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
