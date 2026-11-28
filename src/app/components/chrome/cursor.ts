import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hue: number;
}

const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label, summary, [data-cursor]';



function startCursor(els: { dot: HTMLDivElement; ring: HTMLDivElement; label: HTMLSpanElement; canvas: HTMLCanvasElement }): () => void {
  document.documentElement.classList.add('has-cursor');
  const dot = els.dot;
  const ring = els.ring;
  const label = els.label;
  const canvas = els.canvas;
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const pos = { x: -100, y: -100 };
  const ringPos = { x: -100, y: -100 };
  let scale = 1;
  let targetScale = 1;
  let visible = false;
  const particles: Particle[] = [];
  let raf = 0;
  let lastEmit = 0;
  let dirty = false;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pos.x = e.clientX;
    pos.y = e.clientY;
    if (!visible) {
      visible = true;
      ringPos.x = pos.x;
      ringPos.y = pos.y;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    }
    const now = performance.now();
    if (now - lastEmit > 16 && particles.length < 90) {
      lastEmit = now;
      particles.push({
        x: pos.x,
        y: pos.y,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6 - 0.15,
        life: 1,
        hue: 185 + Math.random() * 80,
      });
    }
  };

  const onOver = (e: PointerEvent) => {
    const target = (e.target as Element | null)?.closest?.(INTERACTIVE) as HTMLElement | null;
    const text = target?.dataset['cursor'];
    targetScale = target ? (text ? 3.2 : 1.9) : 1;
    label.textContent = text && text !== 'true' ? text : '';
    ring.classList.toggle('is-active', !!target);
  };
  // 3D scenes announce hover targets through a custom event.
  const onCustom = (e: Event) => {
    const text = (e as CustomEvent<string | null>).detail;
    targetScale = text ? 3.2 : 1;
    label.textContent = text ?? "";
    ring.classList.toggle("is-active", !!text);
  };
  const onLeave = () => {
    visible = false;
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  };
  const onDown = () => (targetScale *= 0.8);
  const onUp = () => (targetScale /= 0.8);

  const loop = () => {
    ringPos.x += (pos.x - ringPos.x) * 0.18;
    ringPos.y += (pos.y - ringPos.y) * 0.18;
    scale += (targetScale - scale) * 0.16;
    dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${scale})`;
    label.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

    // Only touch the full-screen canvas while there is a trail to draw or erase.
    if (particles.length || dirty) ctx.clearRect(0, 0, canvas.width, canvas.height);
    dirty = particles.length > 0;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]!;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.022;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `hsla(${p.hue}, 95%, 72%, ${p.life * 0.55})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.6 * p.life + 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('frontier:cursor', onCustom);
  document.addEventListener('pointerover', onOver, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('resize', resize);
  return () => {
    cancelAnimationFrame(raf);
    document.documentElement.classList.remove('has-cursor');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('frontier:cursor', onCustom);
    document.removeEventListener('pointerover', onOver);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', resize);
  };
}

/**
 * Desktop-only custom cursor: a precise dot, a lagging lens ring that grows over
 * interactive elements and shows an optional label (`data-cursor="Open"`), plus a faint
 * particle trail. Only mounted for fine pointers without reduced motion.
 */
@Component({
  selector: 'app-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div aria-hidden="true" class="pointer-events-none fixed inset-0 z-[9999]">
      <canvas #canvas class="absolute inset-0 h-full w-full" ></canvas>
      <div
        #ring
        class="cursor-ring absolute -top-5 -left-5 h-10 w-10 rounded-full border border-cyan/60 opacity-0 transition-[border-color,background-color,opacity] duration-300 [&.is-active]:border-cyan [&.is-active]:bg-cyan/10"
        style="backdrop-filter: invert(0.04)"></div>
      <span
        #label
        class="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 font-mono text-[10px] tracking-[0.18em] text-cyan uppercase [&:empty]:hidden"></span>
      <div #dot class="absolute -top-[3px] -left-[3px] h-1.5 w-1.5 rounded-full bg-ink opacity-0 shadow-[0_0_12px_#55E6F2]"></div>
    </div>
  `,
})
export class Cursor {
  private readonly dot = viewChild.required<ElementRef<HTMLDivElement>>('dot');
  private readonly ring = viewChild.required<ElementRef<HTMLDivElement>>('ring');
  private readonly label = viewChild.required<ElementRef<HTMLSpanElement>>('label');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    let stop: (() => void) | null = null;
    afterNextRender(() => {
      stop = startCursor({ dot: this.dot().nativeElement, ring: this.ring().nativeElement, label: this.label().nativeElement, canvas: this.canvas().nativeElement });
    });
    inject(DestroyRef).onDestroy(() => stop?.());
  }
}
