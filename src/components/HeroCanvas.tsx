import { useEffect, useRef } from 'react';

/**
 * SALT AND PEPPER inspired interactive monochrome kinetic field.
 * Renders a crisp architectural grid of micro-nodes on pure white that
 * gently repel and connect with razor-thin ink lines around the cursor.
 */
export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let height = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    let logicalW = canvas.offsetWidth;
    let logicalH = canvas.offsetHeight;

    const mouse = { x: -9999, y: -9999 };
    const spacing = 56;

    interface Dot {
      ox: number;
      oy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }

    let dots: Dot[] = [];

    const buildGrid = () => {
      dots = [];
      for (let y = spacing / 2; y < logicalH; y += spacing) {
        for (let x = spacing / 2; x < logicalW; x += spacing) {
          dots.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 });
        }
      }
    };

    buildGrid();

    const onResize = () => {
      if (!canvas) return;
      logicalW = canvas.offsetWidth;
      logicalH = canvas.offsetHeight;
      width = canvas.width = logicalW * window.devicePixelRatio;
      height = canvas.height = logicalH * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      buildGrid();
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const radius = 165;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < radius && dist > 0.01) {
          const force = (1 - dist / radius) * 2.4;
          d.vx += (dx / dist) * force;
          d.vy += (dy / dist) * force;
        }

        // Spring back to origin
        d.vx += (d.ox - d.x) * 0.065;
        d.vy += (d.oy - d.y) * 0.065;
        d.vx *= 0.84;
        d.vy *= 0.84;
        d.x += d.vx;
        d.y += d.vy;

        const influence = dist < radius ? 1 - dist / radius : 0;

        // Draw crisp ink node
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.1 + influence * 1.9, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(10, 10, 10, ${0.11 + influence * 0.55})`;
        ctx.fill();

        // Draw subtle editorial ink threads near cursor
        if (influence > 0.15) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(10, 10, 10, ${influence * 0.14})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

