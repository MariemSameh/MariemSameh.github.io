import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector, afterNextRender, effect, inject, viewChild } from '@angular/core';
import { sound } from '../../lib/audio';
import { reducedMotion } from '../../lib/media';
import { ui } from '../../lib/store';

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  hue: number;
  tw: number;
  color: string;
  size: number;
}

const HUES = [190, 218, 262, 230];

/**
 * Draws the page-wide deep-space backdrop on a 2D canvas (cheap, no WebGL): parallax
 * layers, a cached nebula, scroll drift, sound-reactive twinkle and a hidden "warp" jump
 * (Konami code / `warp` terminal command). Returns a cleanup function.
 */
function startStarfield(canvas: HTMLCanvasElement, reduced: boolean): () => void {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let stars: Star[] = [];
  // Background + nebula are static: render them once per resize and blit each frame.
  const bg = document.createElement('canvas');
  const bgCtx = bg.getContext('2d', { alpha: false })!;
  let raf = 0;
  let running = true;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollY = window.scrollY;
  let warp = 0;
  let warpTarget = 0;
  let lastWarp = ui.warpCount();

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    // Size from the CSS box (never write an inline width: on mobile a too-wide fixed
    // element would expand the layout viewport).
    w = canvas.clientWidth || document.documentElement.clientWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(520, (w * h) / 3400));
    stars = Array.from({ length: count }, () => {
      const z = Math.random() ** 1.8;
      const depth = 0.25 + z * 0.75;
      const hue = HUES[Math.floor(Math.random() * HUES.length)]!;
      const r = Math.random() * 1.1 + 0.25;
      return { x: Math.random() * w, y: Math.random() * h, z, r, hue, tw: Math.random() * Math.PI * 2, color: `hsl(${hue} 90% ${Math.round(78 + depth * 18)}%)`, size: r * (0.6 + depth * 0.8) * 1.7 };
    });
    bg.width = canvas.width;
    bg.height = canvas.height;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgCtx.fillStyle = '#070A13';
    bgCtx.fillRect(0, 0, w, h);
    const g1 = bgCtx.createRadialGradient(w * 0.78, h * 0.18, 0, w * 0.78, h * 0.18, Math.max(w, h) * 0.55);
    g1.addColorStop(0, 'rgba(149,101,255,0.13)');
    g1.addColorStop(1, 'rgba(149,101,255,0)');
    bgCtx.fillStyle = g1;
    bgCtx.fillRect(0, 0, w, h);
    const g2 = bgCtx.createRadialGradient(w * 0.15, h * 0.85, 0, w * 0.15, h * 0.85, Math.max(w, h) * 0.5);
    g2.addColorStop(0, 'rgba(77,141,255,0.11)');
    g2.addColorStop(1, 'rgba(77,141,255,0)');
    bgCtx.fillStyle = g2;
    bgCtx.fillRect(0, 0, w, h);
    if (reduced) draw(0);
  };

  function draw(t: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
        const size = s.size * (1 + level * 0.6);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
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
    // A case study covers the whole screen: nothing to draw underneath.
    if (ui.caseStudy()) {
      raf = requestAnimationFrame(loop);
      return;
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const nowWarp = ui.warpCount();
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
}

@Component({
  selector: 'app-starfield',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 h-dvh w-full"></canvas>`,
})
export class Starfield {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly reduced = reducedMotion();

  constructor() {
    const injector = inject(Injector);
    let stop: (() => void) | null = null;
    // Restart the animation when the reduced-motion preference changes.
    afterNextRender(() => {
      effect(
        () => {
          stop?.();
          stop = startStarfield(this.canvas().nativeElement, this.reduced());
        },
        { injector },
      );
    });
    inject(DestroyRef).onDestroy(() => stop?.());
  }
}
