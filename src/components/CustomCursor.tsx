import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

/**
 * Ultra-lightweight 60fps Custom Cursor.
 * - Zero `mix-blend-difference` framebuffer readback
 * - Zero Framer Motion spring overhead (single rAF lerp loop that sleeps when idle)
 * - React re-renders ONLY when cursor label or interactive state actually changes
 */
export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  const targetRef = useRef({ x: -120, y: -120 });
  const currentRef = useRef({ x: -120, y: -120 });
  const visibleRef = useRef(false);
  const labelRef = useRef('');
  const pointerRef = useRef(false);
  const animRafRef = useRef<number | null>(null);
  const hitRafRef = useRef<number | null>(null);
  const latestEventRef = useRef<MouseEvent | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    const tick = () => {
      const curr = currentRef.current;
      const target = targetRef.current;
      const dx = target.x - curr.x;
      const dy = target.y - curr.y;

      curr.x += dx * 0.28;
      curr.y += dy * 0.28;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${curr.x}px, ${curr.y}px, 0) translate(-50%, -50%)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${curr.x + 14}px, ${curr.y + 14}px, 0)`;
      }

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        animRafRef.current = requestAnimationFrame(tick);
      } else {
        curr.x = target.x;
        curr.y = target.y;
        animRafRef.current = null;
      }
    };

    const scheduleTick = () => {
      if (animRafRef.current === null) {
        animRafRef.current = requestAnimationFrame(tick);
      }
    };

    const processHitTarget = () => {
      hitRafRef.current = null;
      const e = latestEventRef.current;
      if (!e) return;

      const el = e.target as HTMLElement | null;
      const cursorEl = el?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = cursorEl ? cursorEl.getAttribute('data-cursor') || '' : '';
      const nextPointer = nextLabel
        ? true
        : Boolean(el?.closest('a, button, [role="button"], input, textarea'));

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
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;

      if (!visibleRef.current) {
        currentRef.current.x = e.clientX;
        currentRef.current.y = e.clientY;
        visibleRef.current = true;
        setVisible(true);
      }

      scheduleTick();

      latestEventRef.current = e;
      if (hitRafRef.current === null) {
        hitRafRef.current = requestAnimationFrame(processHitTarget);
      }
    };

    const handleDown = () => setIsPressed(true);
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
      if (animRafRef.current !== null) cancelAnimationFrame(animRafRef.current);
      if (hitRafRef.current !== null) cancelAnimationFrame(hitRafRef.current);
    };
  }, []);

  if (!visible) return null;

  const hasLabel = Boolean(label);
  const dotScale = hasLabel ? 0 : isPressed ? 0.65 : isPointer ? 1.45 : 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200] hidden md:block">
      {/* Crisp Monochrome Dot / Ring (zero mix-blend-difference readback!) */}
      <div
        ref={dotRef}
        style={{
          transform: `translate3d(${currentRef.current.x}px, ${currentRef.current.y}px, 0) translate(-50%, -50%)`,
        }}
        className="fixed top-0 left-0"
      >
        <div
          style={{
            transform: `scale(${dotScale})`,
            opacity: hasLabel ? 0 : 1,
          }}
          className={`h-3.5 w-3.5 rounded-full border border-[var(--bg-primary)]/80 bg-[var(--inv-bg)] transition-[transform,opacity] duration-150 ease-out`}
        />
      </div>

      {/* Crisp Solid Action Pill */}
      <div
        ref={pillRef}
        style={{
          transform: `translate3d(${currentRef.current.x + 14}px, ${currentRef.current.y + 14}px, 0)`,
        }}
        className="fixed top-0 left-0"
      >
        <div
          style={{
            opacity: hasLabel ? 1 : 0,
            transform: `scale(${hasLabel ? (isPressed ? 0.92 : 1) : 0.85})`,
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0E0E0E]/92 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-[transform,opacity] duration-150 ease-out"
        >
          <span>{label}</span>
          <ArrowUpRight className="h-3 w-3" />
        </div>
      </div>
    </div>
  );
}
