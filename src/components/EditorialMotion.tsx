import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
} from 'framer-motion';

/** Razor-thin editorial scroll progress line pinned to viewport top */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-[120] h-[2px] origin-left bg-[var(--ink-primary)]"
    />
  );
}

/** Word-by-word masked upward editorial reveal */
export function SplitTextReveal({
  text,
  italicWords = [],
  className = '',
  delay = 0,
  immediate = false,
}: {
  text: string;
  italicWords?: string[];
  className?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const words = text.split(' ');
  const italicSet = new Set(italicWords.map((w) => w.toLowerCase()));

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => {
        const clean = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
        const isItalic = italicSet.has(clean);
        return (
          <span key={`${word}-${idx}`} className="inline-block overflow-hidden pb-[0.06em]">
            <motion.span
              initial={{ y: '115%', rotate: 2, opacity: 0 }}
              {...(immediate
                ? { animate: { y: '0%', rotate: 0, opacity: 1 } }
                : {
                    whileInView: { y: '0%', rotate: 0, opacity: 1 },
                    viewport: { once: true, amount: 0.2 },
                  })}
              transition={{
                duration: 0.85,
                delay: delay + idx * 0.055,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`inline-block ${isItalic ? 'italic font-normal' : ''}`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/** Awwwards clip-path editorial curtain unveil for images & media cards */
export function ClipReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ clipPath: 'inset(18% 0% 0% 0%)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Animated editorial number counter when scrolled into view */
export function AnimatedStat({
  value,
  suffix = '',
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <div ref={ref} className="border-l border-[#E5E5E5] pl-5 md:pl-7">
      <p className="font-serif text-4xl font-normal tabular-nums tracking-tight text-[#0A0A0A] md:text-6xl">
        {display}
        {suffix}
      </p>
      <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#525252]">
        {label}
      </p>
    </div>
  );
}

