import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * 60fps 3D perspective tilt wrapper.
 * Caches bounding rect on pointer enter and moves a fixed specular glare
 * purely via GPU transform (zero per-frame radial-gradient repaints).
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);

  const smoothX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareTranslateX = useTransform(smoothX, [0, 1], ['-35%', '35%']);
  const glareTranslateY = useTransform(smoothY, [0, 1], ['-35%', '35%']);

  const handleEnter = () => {
    if (ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = rectRef.current || ref.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    rawX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    rawY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handleLeave = () => {
    rectRef.current = null;
    rawX.set(0.5);
    rawY.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }} className={`group ${className}`}>
      <motion.div
        ref={ref}
        onMouseEnter={handleEnter}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full w-full group-hover:will-change-transform"
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        >
          <motion.div
            style={{
              x: glareTranslateX,
              y: glareTranslateY,
              background:
                'radial-gradient(circle, rgba(255,255,255,0.16) 0%, transparent 62%)',
            }}
            className="h-full w-full scale-150 group-hover:will-change-transform"
          />
        </div>
      </motion.div>
    </div>
  );
}
