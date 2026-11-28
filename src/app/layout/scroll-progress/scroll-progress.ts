import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

/** Thin reading-progress bar. Updates a transform directly (no change detection per scroll). */
@Component({
  selector: 'app-scroll-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]', 'aria-hidden': 'true' },
  template: `<div #bar class="h-full origin-left bg-gradient-to-r from-brass via-brass-soft to-tide" style="transform: scaleX(0)"></div>`,
})
export class ScrollProgress {
  private readonly bar = viewChild.required<ElementRef<HTMLDivElement>>('bar');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let frame = 0;
      const update = () => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        this.bar().nativeElement.style.transform = `scaleX(${p})`;
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      update();
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        cancelAnimationFrame(frame);
      });
    });
  }
}
