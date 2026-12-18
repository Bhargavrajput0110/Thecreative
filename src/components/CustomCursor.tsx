import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/**
 * 60fps GPU-only Inverted Difference Lens Cursor + Glass Action Pill + Click Ripple.
 * Zero per-mousemove React re-renders; animates strictly via transform/scale.
 */
export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const visibleRef = useRef(false);
  const labelRef = useRef('');
  const pointerRef = useRef(false);
  const rafPendingRef = useRef(false);
  const latestEventRef = useRef<MouseEvent | null>(null);

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);
  const stretchX = useMotionValue(1);
  const stretchY = useMotionValue(1);
  const angle = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 460, damping: 34, mass: 0.3 });
  const smoothY = useSpring(mouseY, { stiffness: 460, damping: 34, mass: 0.3 });
  const smoothSX = useSpring(stretchX, { stiffness: 300, damping: 24 });
  const smoothSY = useSpring(stretchY, { stiffness: 300, damping: 24 });

  const lastPos = useRef({ x: 0, y: 0 });
  const rippleId = useRef(0);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    const processTarget = () => {
      rafPendingRef.current = false;
      const e = latestEventRef.current;
      if (!e) return;

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = cursorEl ? cursorEl.getAttribute('data-cursor') || '' : '';
      const nextPointer = nextLabel
        ? true
        : Boolean(target?.closest('a, button, [role="button"], input, textarea'));

      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setLabel(nextLabel);
      }
      if (nextPointer !== pointerRef.current) {
        pointerRef.current = nextPointer;
        setIsPointer(nextPointer);
      }
    };

    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const speed = Math.min(Math.hypot(dx, dy), 40);
      lastPos.current = { x: e.clientX, y: e.clientY };

      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      if (speed > 2.5) {
        angle.set((Math.atan2(dy, dx) * 180) / Math.PI);
        stretchX.set(1 + speed * 0.012);
        stretchY.set(1 - speed * 0.006);
      }

      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        stretchX.set(1);
        stretchY.set(1);
      }, 80);

      latestEventRef.current = e;
      if (!rafPendingRef.current) {
        rafPendingRef.current = true;
        requestAnimationFrame(processTarget);
      }
    };

    const handleDown = (e: MouseEvent) => {
      setIsPressed(true);
      const id = ++rippleId.current;
      setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 580);
    };

    const handleUp = () => setIsPressed(false);
    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [angle, mouseX, mouseY, stretchX, stretchY]);

  if (!visible) return null;

  const hasLabel = Boolean(label);
  const lensScale = isPressed ? 0.42 : isPointer ? 1 : 0.52;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200] hidden md:block">
      {/* Click Ripple Rings */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.5, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.19, 1, 0.22, 1] }}
            style={{ left: r.x - 18, top: r.y - 18 }}
            className="fixed h-9 w-9 rounded-full border border-[var(--ink-primary)] will-change-transform"
          />
        ))}
      </AnimatePresence>

      {/* Default Mode: Fixed 34px GPU-Scaled Difference Lens */}
      {!hasLabel ? (
        <motion.div
          style={{
            x: smoothX,
            y: smoothY,
            translateX: '-50%',
            translateY: '-50%',
            rotate: angle,
            scaleX: smoothSX,
            scaleY: smoothSY,
          }}
          className="fixed top-0 left-0 h-[34px] w-[34px] will-change-transform mix-blend-difference"
        >
          <motion.div
            animate={{ scale: lensScale }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="h-full w-full rounded-full bg-white"
          />
        </motion.div>
      ) : (
        /* Action Mode: Compact Frosted Glass Pill */
        <motion.div
          style={{
            x: smoothX,
            y: smoothY,
            translateX: '14px',
            translateY: '14px',
          }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: isPressed ? 0.92 : 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="fixed top-0 left-0 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0E0E0E]/85 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md will-change-transform"
        >
          <span>{label}</span>
          <ArrowUpRight className="h-3 w-3" />
        </motion.div>
      )}
    </div>
  );
}
