import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export function CustomCursor() {
  const { mode } = useTheme();
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState('');
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const dotX = useSpring(mouseX, { stiffness: 900, damping: 45, mass: 0.25 });
  const dotY = useSpring(mouseY, { stiffness: 900, damping: 45, mass: 0.25 });

  const ringX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.6 });
  const ringY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.6 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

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

    const handleLeave = () => setVisible(false);
    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY, visible]);

  if (!visible) return null;

  const hasLabel = Boolean(label);
  const isNight = mode === 'night';
  const solidBg = isNight ? '#FAFAFA' : '#0A0A0A';
  const labelText = isNight ? 'text-[#080808]' : 'text-white';
  const borderCol = hasLabel
    ? solidBg
    : isPointer
      ? isNight
        ? 'rgba(250, 250, 250, 0.85)'
        : 'rgba(10, 10, 10, 0.85)'
      : isNight
        ? 'rgba(250, 250, 250, 0.35)'
        : 'rgba(10, 10, 10, 0.3)';

  return (
    <div className="pointer-events-none fixed inset-0 z-[200] hidden md:block">
      {!hasLabel && (
        <motion.div
          style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%' }}
          animate={{
            scale: isPressed ? 0.6 : isPointer ? 0.4 : 1,
            opacity: 1,
          }}
          transition={{ duration: 0.15 }}
          className={`fixed top-0 left-0 h-2 w-2 rounded-full ${
            isNight ? 'bg-[#FAFAFA]' : 'bg-[#0A0A0A]'
          }`}
        />
      )}

      <motion.div
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: hasLabel ? 96 : isPointer ? 48 : 34,
          height: hasLabel ? 96 : isPointer ? 48 : 34,
          scale: isPressed ? 0.9 : 1,
          backgroundColor: hasLabel ? solidBg : 'rgba(0, 0, 0, 0)',
          borderColor: borderCol,
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border text-center"
      >
        {hasLabel && (
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`px-2 text-[9px] font-semibold uppercase leading-tight tracking-[0.16em] ${labelText}`}
          >
            {label}
          </motion.span>
        )}
      </motion.div>
    </div>
  );
}
