import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * 60fps Venom Symbiote Liquid Fluid Transition.
 * Draws multi-tendril organic viscous ink/mercury waves erupting from the trigger
 * origin, completely engulfing the screen at peak (flipping the theme underneath),
 * then dissolving smoothly to reveal the new Day or Night world.
 */
export function VenomTransition() {
  const { venomState, onVenomPeak, onVenomComplete } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!venomState?.active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { originX, originY, targetMode } = venomState;
    const maxRadius = Math.hypot(
      Math.max(originX, w - originX),
      Math.max(originY, h - originY)
    ) * 1.32;

    const fillHex = targetMode === 'night' ? '#080808' : '#FFFFFF';
    const sheenColor =
      targetMode === 'night'
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(10, 10, 10, 0.08)';

    // Generate organic symbiote tendrils around 360 degrees
    const tendrilCount = 28;
    const tendrils = Array.from({ length: tendrilCount }, (_, i) => {
      const baseAngle = (i / tendrilCount) * Math.PI * 2;
      return {
        angle: baseAngle,
        speed: 0.78 + ((i * 37) % 100) / 170,
        amp: 0.18 + ((i * 53) % 100) / 260,
        freq: 2.2 + ((i * 19) % 10) * 0.25,
        phase: (i * 1.7) % (Math.PI * 2),
        dropletDist: 1.08 + ((i * 29) % 45) / 120,
        dropletRadius: 6 + ((i * 13) % 16),
      };
    });

    const totalDuration = 1280; // ms
    const peakFraction = 0.56;
    const startTime = performance.now();
    let peaked = false;
    let rafId = 0;
    canvas.style.opacity = '1';

    const drawBlob = (progress: number, alpha: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.globalAlpha = alpha;

      // Eased expansion curve with viscous acceleration
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      const baseR = eased * maxRadius;

      // Build smooth closed spline through organic tendril tips
      const points: { x: number; y: number }[] = [];
      const steps = 72;
      for (let i = 0; i < steps; i++) {
        const theta = (i / steps) * Math.PI * 2;
        // Combine harmonic waves for living Venom symbiote tentacles
        const t = progress * 6.5;
        const wave1 = Math.sin(theta * 7 + t) * 0.14;
        const wave2 = Math.cos(theta * 13 - t * 1.4) * 0.09;
        const wave3 = Math.sin(theta * 21 + t * 2.1) * 0.05;
        const tentacleSpike =
          Math.pow(Math.max(0, Math.sin(theta * 5 + t * 0.6)), 3) * 0.26;

        // Smooth out tentacles near full coverage so screen seals completely
        const tentacleWeight = Math.sin(Math.min(1, progress) * Math.PI);
        const r =
          baseR *
          (1 + (wave1 + wave2 + wave3 + tentacleSpike) * tentacleWeight);

        points.push({
          x: originX + Math.cos(theta) * r,
          y: originY + Math.sin(theta) * r,
        });
      }

      // Draw main viscous symbiote fluid body
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const next = points[(i + 1) % points.length];
        const midX = (curr.x + next.x) / 2;
        const midY = (curr.y + next.y) / 2;
        if (i === 0) {
          const prev = points[points.length - 1];
          ctx.moveTo((prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
        }
        ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
      }
      ctx.closePath();
      ctx.fillStyle = fillHex;
      ctx.fill();

      // Glossy symbiote wet edge highlight
      ctx.lineWidth = 3;
      ctx.strokeStyle = sheenColor;
      ctx.stroke();

      // Leading Venom tendrils & detached liquid droplets racing ahead of the wave
      if (progress > 0.06 && progress < 0.85) {
        const fadeDrops = Math.sin(progress * Math.PI);
        for (const tr of tendrils) {
          const angleWobble =
            tr.angle + Math.sin(progress * 8 + tr.phase) * 0.08;
          const dist = baseR * tr.dropletDist * tr.speed;
          const dx = originX + Math.cos(angleWobble) * dist;
          const dy = originY + Math.sin(angleWobble) * dist;
          const rad = tr.dropletRadius * fadeDrops;

          if (rad > 1) {
            // Viscous strand connecting droplet to main body
            ctx.beginPath();
            ctx.moveTo(
              originX + Math.cos(angleWobble) * (baseR * 0.85),
              originY + Math.sin(angleWobble) * (baseR * 0.85)
            );
            ctx.lineTo(dx, dy);
            ctx.strokeStyle = fillHex;
            ctx.lineWidth = Math.max(1.5, rad * 0.45);
            ctx.lineCap = 'round';
            ctx.stroke();

            // Liquid droplet head
            ctx.beginPath();
            ctx.arc(dx, dy, rad, 0, Math.PI * 2);
            ctx.fillStyle = fillHex;
            ctx.fill();
          }
        }
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / totalDuration);

      if (t < peakFraction) {
        // Phase 1: Venom fluid surges across screen
        const p = t / peakFraction;
        drawBlob(p, 1);
      } else {
        // Flip underlying theme at exact peak of full-screen coverage; draw sealed peak once
        if (!peaked) {
          peaked = true;
          drawBlob(1, 1);
          onVenomPeak();
        }
        // Phase 2: Pure GPU compositor opacity fade (no per-frame 2D canvas redraw)
        const fadeProgress = (t - peakFraction) / (1 - peakFraction);
        const smoothFade = 1 - fadeProgress * fadeProgress;
        canvas.style.opacity = String(Math.max(0, smoothFade));
      }

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        canvas.style.opacity = '1';
        onVenomComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.style.opacity = '1';
    };
  }, [venomState, onVenomPeak, onVenomComplete]);

  if (!venomState?.active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[250] h-full w-full"
    />
  );
}

