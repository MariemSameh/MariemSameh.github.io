import { useEffect, useRef } from 'react';
import { sound } from '../../lib/audio';
import { ui } from '../../lib/store';

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  hue: number;
  tw: number;
}

const HUES = [190, 218, 262, 230];

/**
 * The page-wide deep-space backdrop: a 2D canvas (cheap, no WebGL) with
 * parallax layers, a soft nebula, scroll drift, sound-reactive twinkle and
 * a hidden "warp" jump (Konami code / `warp` terminal command).
 */
export function Starfield({ reduced }: { reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars: Star[] = [];
    let raf = 0;
    let running = true;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollY = window.scrollY;
    let warp = 0;
    let warpTarget = 0;
    let lastWarp = ui.get().warp;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      // Size from the CSS box (never write an inline width: on mobile a too-wide fixed
      // element would expand the layout viewport).
      w = canvas.clientWidth || document.documentElement.clientWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(520, (w * h) / 3400));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() ** 1.8,
        r: Math.random() * 1.1 + 0.25,
        hue: HUES[Math.floor(Math.random() * HUES.length)]!,
        tw: Math.random() * Math.PI * 2,
      }));
      if (reduced) draw(0);
    };

    const drawNebula = (t: number) => {
      const g1 = ctx.createRadialGradient(w * 0.78 + mouse.x * 20, h * 0.18, 0, w * 0.78, h * 0.18, Math.max(w, h) * 0.55);
      g1.addColorStop(0, 'rgba(149,101,255,0.13)');
      g1.addColorStop(1, 'rgba(149,101,255,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);
      const drift = Math.sin(t * 0.00008) * 0.05;
      const g2 = ctx.createRadialGradient(w * (0.15 + drift), h * 0.85, 0, w * 0.15, h * 0.85, Math.max(w, h) * 0.5);
      g2.addColorStop(0, 'rgba(77,141,255,0.11)');
      g2.addColorStop(1, 'rgba(77,141,255,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
    };

    function draw(t: number) {
      ctx.fillStyle = '#070A13';
      ctx.fillRect(0, 0, w, h);
      drawNebula(t);
      const level = sound.level();
      const cx = w / 2;
      const cy = h / 2;
      for (const s of stars) {
        const depth = 0.25 + s.z * 0.75;
        let x = s.x + mouse.x * 18 * depth;
        let y = s.y + mouse.y * 12 * depth - ((scrollY * 0.04 * depth) % h);
        if (y < 0) y += h;
        const twinkle = reduced ? 0.8 : 0.6 + 0.4 * Math.sin(t * 0.0015 + s.tw);
        const alpha = Math.min(1, (0.25 + depth * 0.75) * twinkle + level * 0.5 * depth);
        if (warp > 0.01) {
          // Streak outward from the centre.
          const dx = x - cx;
          const dy = y - cy;
          const len = warp * 90 * depth;
          const d = Math.hypot(dx, dy) || 1;
          ctx.strokeStyle = `hsla(${s.hue}, 90%, 80%, ${alpha})`;
          ctx.lineWidth = s.r * depth * 1.4;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (dx / d) * len, y + (dy / d) * len);
          ctx.stroke();
          x = x + (dx / d) * warp * 14 * depth;
          y = y + (dy / d) * warp * 14 * depth;
        } else {
          ctx.fillStyle = `hsla(${s.hue}, 90%, ${78 + depth * 18}%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, s.r * (0.6 + depth * 0.8) * (1 + level * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
        if (warp > 0.01) {
          s.x = x - mouse.x * 18 * depth;
          s.y = y - mouse.y * 12 * depth + ((scrollY * 0.04 * depth) % h);
          if (s.x < -50 || s.x > w + 50 || s.y < -50 || s.y > h + 50) {
            s.x = cx + (Math.random() - 0.5) * 80;
            s.y = cy + (Math.random() - 0.5) * 80;
          }
        }
      }
    }

    const loop = (t: number) => {
      if (!running) return;
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const nowWarp = ui.get().warp;
      if (nowWarp !== lastWarp) {
        lastWarp = nowWarp;
        warpTarget = 1;
        window.setTimeout(() => (warpTarget = 0), 1600);
      }
      warp += (warpTarget - warp) * 0.06;
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / w - 0.5) * 2;
      mouse.ty = (e.clientY / h - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-dvh w-full" />;
}
