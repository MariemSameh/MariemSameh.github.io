import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { ICONS, Icon } from '../shared/icon';
import { sound } from '../../lib/audio';
import { scrollToTop } from '../../lib/scroll';

const C = 2 * Math.PI * 20;

/** Appears after the first screen; its ring shows how far through the story you are. */
@Component({
  selector: 'app-back-to-top',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="top()"
      aria-label="Back to top"
      [attr.tabindex]="visible() ? 0 : -1"
      [attr.aria-hidden]="!visible()"
      data-cursor="Top"
      class="group fixed right-4 bottom-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-deep/90 transition-all duration-500 sm:right-6 sm:bottom-6"
      [class]="visible() ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'"
    >
      <svg class="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="rgb(166 178 204 / .18)" stroke-width="1.5" />
        <circle #ring cx="24" cy="24" r="20" fill="none" stroke="url(#btt)" stroke-width="1.5" [attr.stroke-dasharray]="C" [attr.stroke-dashoffset]="C" stroke-linecap="round" />
        <defs>
          <linearGradient id="btt"><stop offset="0" stop-color="#55E6F2" /><stop offset="1" stop-color="#9565FF" /></linearGradient>
        </defs>
      </svg>
      <app-icon [icon]="I.ArrowUp" [size]="18" class="transition-transform duration-300 group-hover:-translate-y-0.5" />
    </button>
  `,
})
export class BackToTop {
  protected readonly I = ICONS;
  protected readonly C = C;
  protected readonly visible = signal(false);
  private readonly ring = viewChild.required<ElementRef<SVGCircleElement>>('ring');

  constructor() {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        // Written straight to the DOM: no change detection per scroll frame.
        this.ring().nativeElement.setAttribute('stroke-dashoffset', String(C * (1 - p)));
        this.visible.set(p > 0.06);
      });
    };
    afterNextRender(() => {
      on();
      addEventListener('scroll', on, { passive: true });
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', on);
    });
  }

  protected top() {
    sound.whoosh();
    scrollToTop();
    document.querySelector<HTMLElement>('#portal h1')?.focus({ preventScroll: true });
  }
}
