import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * Scroll-triggered entrance.
 *
 *   <div appReveal>…</div>                      fades + rises the element
 *   <ul appReveal stagger>…<li data-reveal>     staggers children marked data-reveal
 *
 * Content is fully visible without JS and with reduced motion. GSAP only
 * animates *from* a hidden state once it is loaded, and never hides
 * something the visitor can already see.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  readonly revealDelay = input(0);
  readonly revealY = input(28);
  readonly stagger = input(false, { transform: (v: unknown) => v !== false && v !== null });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);
    let destroyed = false;
    let revert: (() => void) | undefined;
    destroyRef.onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(() => {
      if (motion.reducedMotion()) return;
      const wasReady = motion.gsapReady;

      void motion.loadGsap().then((gsap) => {
        if (destroyed) return;
        // If GSAP arrived late, leave already-visible content alone (no flash).
        if (!wasReady && host.getBoundingClientRect().top < window.innerHeight) return;

        const targets = this.stagger() ? Array.from(host.querySelectorAll<HTMLElement>('[data-reveal]')) : [host];
        if (!targets.length) return;

        const ctx = gsap.context(() => {
          gsap.from(targets, {
            autoAlpha: 0,
            y: this.revealY(),
            duration: 1,
            delay: this.revealDelay(),
            ease: 'expo.out',
            stagger: this.stagger() ? 0.08 : 0,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: host, start: 'top 88%', once: true },
          });
        }, host);
        revert = () => ctx.revert();
      });
    });
  }
}
