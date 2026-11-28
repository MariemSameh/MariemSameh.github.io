import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * Scroll-linked parallax. `appParallax="12"` moves the element from +12% to -12%
 * of its height while it crosses the viewport. Negative values reverse direction.
 */
@Directive({ selector: '[appParallax]' })
export class ParallaxDirective {
  readonly appParallax = input<number | string>(10);
  readonly parallaxScale = input<number>(1);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionService);
    let destroyed = false;
    let revert: (() => void) | undefined;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(() => {
      if (motion.reducedMotion()) return;
      void motion.load().then(({ gsap }) => {
        if (destroyed) return;
        const amount = Number(this.appParallax()) || 0;
        const scale = this.parallaxScale();
        const ctx = gsap.context(() => {
          gsap.fromTo(
            host,
            { yPercent: amount, scale },
            {
              yPercent: -amount,
              scale,
              ease: 'none',
              scrollTrigger: { trigger: host.parentElement ?? host, start: 'top bottom', end: 'bottom top', scrub: true },
            },
          );
        });
        revert = () => ctx.revert();
      });
    });
  }
}
