import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Zero-re-render Preloader: updates the counter and GPU scaleX bar via DOM refs
 * so React never re-renders during the 60fps progress ramp.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [done, setDone] = useState(false);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const start = performance.now();
    const duration = 1100;
    let rafId = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / duration);
      const pct = Math.round(ratio * 100);
      if (counterRef.current) {
        counterRef.current.textContent = String(pct).padStart(3, '0');
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        doneTimer = window.setTimeout(() => {
          setDone(true);
        }, 140);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {!done && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#080808] px-6 py-8 text-white md:px-12"
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-white/60">
            <span>Digital · Influencer · Event</span>
            <span>Est. Creative Collective</span>
          </div>

          <div className="flex flex-col items-center justify-center gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <BrandLogo variant="on-dark" size="xl" />
            </motion.div>
            <div className="h-[1px] w-56 overflow-hidden bg-white/15">
              <div
                ref={barRef}
                style={{ transform: 'scaleX(0)' }}
                className="h-full w-full origin-left bg-white will-change-transform"
              />
            </div>
          </div>

          <div className="flex items-end justify-between">
            <span className="text-[11px] uppercase tracking-[0.16em] text-white/50">
              Loading Archive
            </span>
            <span
              ref={counterRef}
              className="font-sans text-5xl font-semibold tabular-nums tracking-[-0.04em] md:text-6xl"
            >
              000
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
