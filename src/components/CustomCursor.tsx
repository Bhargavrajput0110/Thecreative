import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/**
 * Awwwards-style Inverted Difference Lens Cursor + Glass Action Pill + Click Ripple.
 * - Default: crisp `mix-blend-difference` inverted lens that stretches smoothly with pointer velocity.
 * - On `[data-cursor]` targets: morphs into a sleek frosted-glass pill with directional arrow (never blocks UI).
 * - On click: emits a crisp expanding ripple ring.
 */
export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);
  const stretchX = useMotionValue(1);
  const stretchY = useMotionValue(1);
  const angle = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 420, damping: 32, mass: 0.35 });
  const smoothY = useSpring(mouseY, { stiffness: 420, damping: 32, mass: 0.35 });
  const smoothSX = useSpring(stretchX, { stiffness: 280, damping: 24 });
  const smoothSY = useSpring(stretchY, { stiffness: 280, damping: 24 });

  const lastPos = useRef({ x: 0, y: 0 });
  const rippleId = useRef(0);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      const speed = Math.min(Math.hypot(dx, dy), 45);
      lastPos.current = { x: e.clientX, y: e.clientY };

      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      if (speed > 2) {
        angle.set((Math.atan2(dy, dx) * 180) / Math.PI);
        stretchX.set(1 + speed * 0.014);
        stretchY.set(1 - speed * 0.007);
      }

      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        stretchX.set(1);
        stretchY.set(1);
      }, 90);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      if (cursorEl) {
        setLabel(cursorEl.getAttribute('data-cursor') || '');
        setIsPointer(true);
        return;
      }

      setLabel('');
      const interactive = target?.closest('a, button, [role="button"], input, textarea');
      setIsPointer(Boolean(interactive));
    };

    const handleDown = (e: MouseEvent) => {
      setIsPressed(true);
      const id = ++rippleId.current;
      setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };

    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [angle, mouseX, mouseY, stretchX, stretchY, visible]);

  if (!visible) return null;

  const hasLabel = Boolean(label);

  return (
    <div className="pointer-events-none fixed inset-0 z-[200] hidden md:block">
      {/* Click Ripple Rings */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.55, scale: 0.2 }}
            animate={{ opacity: 0, scale: 2.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            style={{ left: r.x - 18, top: r.y - 18 }}
            className="fixed h-9 w-9 rounded-full border border-[var(--ink-primary)]"
          />
        ))}
      </AnimatePresence>

      {/* Default Mode: Inverted Difference Liquid Lens */}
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
          animate={{
            width: isPointer ? 34 : 18,
            height: isPointer ? 34 : 18,
            scale: isPressed ? 0.72 : 1,
          }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          className="fixed top-0 left-0 rounded-full bg-white mix-blend-difference"
        />
      ) : (
        /* Action Mode: Sleek Compact Frosted Glass Pill offset slightly so it never hides text */
        <motion.div
          style={{
            x: smoothX,
            y: smoothY,
            translateX: '14px',
            translateY: '14px',
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: isPressed ? 0.92 : 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="fixed top-0 left-0 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0E0E0E]/85 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_rgba(0,0,0,0.3)] backdrop-blur-md"
        >
          <span>{label}</span>
          <ArrowUpRight className="h-3 w-3" />
        </motion.div>
      )}
    </div>
  );
}
