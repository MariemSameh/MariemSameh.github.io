import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, input, output, signal } from '@angular/core';
import { PROFILE } from '../../content/profile';

/**
 * Real preloading: progress advances only as actual work completes (display font,
 * portrait decode, and the 3D chunk on large screens). A slow or failed task never
 * blocks the site for more than 6 seconds.
 */
@Component({
  selector: 'app-preloader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 z-[90] grid place-items-center bg-void transition-opacity duration-[450ms]" [style.opacity]="closing() ? 0 : 1" role="status" aria-live="polite" [attr.aria-label]="'Loading the digital frontier, ' + pct() + ' percent'">
      <div class="flex flex-col items-center gap-7">
        <div class="relative h-28 w-28">
          <svg viewBox="0 0 100 100" class="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgb(166 178 204 / .12)" stroke-width="1" />
            <circle cx="50" cy="50" r="46" fill="none" stroke="url(#pl)" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="289" [attr.stroke-dashoffset]="289 * (1 - shown() / 100)" />
            <defs>
              <linearGradient id="pl"><stop offset="0" stop-color="#55E6F2" /><stop offset="1" stop-color="#9565FF" /></linearGradient>
            </defs>
          </svg>
          <div class="absolute inset-3 rounded-full border border-dashed border-mist/15" style="animation: spin-slow 14s linear infinite"></div>
          <div class="absolute inset-0 grid place-items-center font-mono text-sm text-ink tabular-nums">{{ pct() }}%</div>
        </div>
        <div class="text-center">
          <p class="font-display text-sm tracking-[0.4em] text-ink">{{ name }}</p>
          <p class="mt-2 font-mono text-[10px] tracking-[0.3em] text-mist uppercase">Calibrating the frontier</p>
        </div>
      </div>
    </div>
  `,
})
export class Preloader {
  readonly tasks = input.required<readonly (() => Promise<unknown>)[]>();
  readonly done = output<void>();
  protected readonly name = PROFILE.shortName.toUpperCase();
  protected readonly shown = signal(0);
  protected readonly pct = computed(() => Math.round(this.shown()));
  protected readonly closing = signal(false);

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const tasks = this.tasks();
      const total = tasks.length;
      let finished = 0;
      let closed = false;
      let raf = 0;
      // Smoothly approach the real progress value.
      const animateTo = (target: number) => {
        cancelAnimationFrame(raf);
        const tick = () => {
          const s = this.shown();
          const next = Math.abs(target - s) < 0.5 ? target : s + (target - s) * 0.2;
          this.shown.set(next);
          if (next !== target) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      const finish = () => {
        if (closed) return;
        closed = true;
        animateTo(100);
        window.setTimeout(() => this.closing.set(true), 350);
        window.setTimeout(() => this.done.emit(), 800);
      };
      tasks.forEach((task) =>
        task()
          .catch(() => undefined)
          .finally(() => {
            finished += 1;
            animateTo((finished / total) * 100);
            if (finished === total) finish();
          }),
      );
      if (!total) finish();
      const guard = window.setTimeout(finish, 6000);
      destroy.onDestroy(() => {
        window.clearTimeout(guard);
        cancelAnimationFrame(raf);
      });
    });
  }
}
