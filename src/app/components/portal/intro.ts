import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input, output, signal, viewChild } from '@angular/core';
import { TAGLINE } from '../../content/profile';
import { sound } from '../../lib/audio';
import { ICONS, Icon } from '../shared/icon';

interface P {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  hue: number;
  size: number;
  delay: number;
}

/** Samples the pixels of `text` drawn on an offscreen canvas into target points. */
function sampleText(text: string, w: number, h: number, step: number): { x: number; y: number }[] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  let fontSize = Math.min(w / (text.length * 0.78), h * 0.32);
  ctx.font = `700 ${fontSize}px "Unbounded Variable", system-ui, sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > w * 0.82) {
    fontSize *= (w * 0.82) / measured;
    ctx.font = `700 ${fontSize}px "Unbounded Variable", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h * 0.44);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts: { x: number; y: number }[] = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3]! > 128) pts.push({ x, y });
    }
  }
  return pts;
}


/** Particles drift in and assemble the name; `state.burst` scatters them on enter. */
function startIntroParticles(canvas: HTMLCanvasElement, state: { burst: boolean }, onReady: () => void): () => void {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || document.documentElement.clientWidth;
  const h = canvas.clientHeight || window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const mobile = w < 640;
  const step = mobile ? 3 : w < 1200 ? 4 : 5;
  let targets = sampleText('MARIEM', w, h, step);
  const max = mobile ? 1400 : 3200;
  if (targets.length > max) {
    const keep = max / targets.length;
    targets = targets.filter(() => Math.random() < keep);
  }
  const particles: P[] = targets.map((t) => {
    const a = Math.random() * Math.PI * 2;
    const r = Math.max(w, h) * (0.6 + Math.random() * 0.5);
    return {
      x: w / 2 + Math.cos(a) * r,
      y: h / 2 + Math.sin(a) * r,
      tx: t.x,
      ty: t.y,
      vx: 0,
      vy: 0,
      hue: 185 + (t.x / w) * 85,
      size: Math.random() * 1.3 + (mobile ? 1 : 1.2),
      delay: Math.random() * 500,
    };
  });
  const mouse = { x: -9999, y: -9999 };
  const start = performance.now();
  let raf = 0;
  let announced = false;

  const onMove = (e: PointerEvent) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const loop = (now: number) => {
    const t = now - start;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(7,10,19,0.28)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const burst = state.burst;
    for (const p of particles) {
      if (burst) {
        const dx = p.x - w / 2;
        const dy = p.y - h / 2;
        const d = Math.hypot(dx, dy) || 1;
        p.vx += (dx / d) * 1.6;
        p.vy += (dy / d) * 1.6;
      } else if (t > p.delay) {
        p.vx += (p.tx - p.x) * 0.012;
        p.vy += (p.ty - p.y) * 0.012;
        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const md = mdx * mdx + mdy * mdy;
        if (md < 6400) {
          const f = (6400 - md) / 6400;
          p.vx += (mdx / 40) * f * 2.2;
          p.vy += (mdy / 40) * f * 2.2;
        }
      }
      p.vx *= burst ? 0.98 : 0.86;
      p.vy *= burst ? 0.98 : 0.86;
      p.x += p.vx;
      p.y += p.vy;
      ctx.fillStyle = `hsla(${p.hue}, 95%, 72%, 0.95)`;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    if (!announced && t > 1700) {
      announced = true;
      onReady();
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
  };
}

/**
 * Chapter 01 intro gate. Particles drift in from deep space and assemble the name; the
 * visitor enters with or without sound. Skippable from the first frame, shown once per session.
 */
@Component({
  selector: 'app-intro',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      class="fixed inset-0 z-[80] overflow-hidden bg-void transition-opacity duration-[600ms]"
      [style.opacity]="leaving() ? 0 : 1"
      [style.transition-delay]="leaving() ? '150ms' : '0ms'"
    >
      <canvas #canvas aria-hidden="true" class="absolute inset-0 h-full w-full"></canvas>
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#070A13_85%)]"></div>

      <button type="button" (click)="enter(true)" class="absolute top-5 right-5 z-10 rounded-full border border-mist/20 bg-deep/50 px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-mist uppercase backdrop-blur hover:border-cyan/60 hover:text-ink">
        Skip intro
      </button>

      <div class="absolute inset-x-0 top-[58%] z-10 flex flex-col items-center px-6 text-center">
        <h1 id="intro-title" [class]="reduced() ? 'font-display text-[clamp(2.6rem,12vw,8rem)] font-bold tracking-tight text-gradient' : 'sr-only'">MARIEM</h1>
        <p class="anim-rise font-display text-[clamp(0.95rem,2.2vw,1.35rem)] tracking-wide text-ink/90" [style.animation-delay]="reduced() ? '0ms' : '1100ms'">Welcome to my digital frontier.</p>
        <p class="anim-fade-in mt-2 font-mono text-[11px] tracking-[0.3em] text-mist uppercase" [style.animation-delay]="reduced() ? '0ms' : '1500ms'">{{ tagline }}</p>

        <div class="mt-9 flex flex-col items-center gap-4 transition-[opacity,transform] duration-[800ms] ease-out-expo" [class]="ready() ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'">
          <button #enterBtn type="button" (click)="enter(true)" class="btn btn-primary group !min-h-14 !px-8 !text-[13px] !tracking-[0.25em] uppercase" data-cursor="Enter">
            <span class="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span class="absolute inline-flex h-full w-full rounded-full bg-void/50" style="animation: pulse-ring 1.6s ease-out infinite"></span>
              <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-void"></span>
            </span>
            Enter my world
            <app-icon [icon]="I.Volume2" />
          </button>
          <button type="button" (click)="enter(false)" data-no-autosound class="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-mist uppercase underline-offset-4 hover:text-ink hover:underline">
            <app-icon [icon]="I.VolumeX" [size]="14" /> Enter without sound
          </button>
        </div>
      </div>
    </div>
  `,
})
export class Intro {
  readonly reduced = input(false);
  readonly entered = output<void>();
  protected readonly I = ICONS;
  protected readonly tagline = TAGLINE;
  protected readonly ready = signal(false);
  protected readonly leaving = signal(false);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly enterBtn = viewChild.required<ElementRef<HTMLButtonElement>>('enterBtn');
  private readonly state = { burst: false };

  constructor() {
    let stop: (() => void) | null = null;
    afterNextRender(() => {
      if (this.reduced()) {
        this.markReady();
        return;
      }
      stop = startIntroParticles(this.canvas().nativeElement, this.state, () => this.markReady());
    });
    inject(DestroyRef).onDestroy(() => stop?.());
  }

  private markReady() {
    this.ready.set(true);
    setTimeout(() => this.enterBtn().nativeElement.focus({ preventScroll: true }));
  }

  protected async enter(withSound: boolean) {
    if (this.leaving()) return;
    if (!withSound) sound.optOut();
    if (withSound) {
      await sound.enable();
      sound.intro();
    }
    this.state.burst = true;
    this.leaving.set(true);
    window.setTimeout(() => this.entered.emit(), this.reduced() ? 0 : 420);
  }
}
