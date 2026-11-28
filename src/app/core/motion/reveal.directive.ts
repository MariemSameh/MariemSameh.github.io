import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionService } from './motion.service';

export type RevealMode = 'fade' | 'lines' | 'words' | 'clip' | 'stagger';

/**
 * Scroll-triggered entrances.
 *
 *   appReveal              fade + rise
 *   appReveal="lines"      split into masked lines that slide up (headings, paragraphs)
 *   appReveal="words"      words slide up one by one
 *   appReveal="clip"       image wipe: clip-path opens from the bottom
 *   appReveal="stagger"    children marked [data-reveal] rise in sequence
 *
 * Content is fully visible without JS and with reduced motion. Nothing the
 * visitor can already see is hidden after the fact.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  readonly appReveal = input<RevealMode | ''>('');
  readonly revealDelay = input(0);
  readonly revealStart = input('top 85%');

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
      const wasReady = motion.gsapReady;

      void motion.load().then(({ gsap, SplitText }) => {
        if (destroyed) return;
        if (!wasReady && host.getBoundingClientRect().top < window.innerHeight * 0.9) return;

        const mode = this.appReveal() || 'fade';
        const scrollTrigger = { trigger: host, start: this.revealStart(), once: true };
        const delay = this.revealDelay();

        const ctx = gsap.context(() => {
          switch (mode) {
            case 'lines':
            case 'words': {
              const split = SplitText.create(host, {
                type: mode === 'lines' ? 'lines' : 'words,lines',
                mask: 'lines',
                linesClass: 'split-line',
                autoSplit: true,
                onSplit: (self) =>
                  gsap.from(mode === 'lines' ? self.lines : self.words, {
                    yPercent: 110,
                    duration: 1.15,
                    ease: 'expo.out',
                    stagger: mode === 'lines' ? 0.09 : 0.035,
                    delay,
                    scrollTrigger,
                  }),
              });
              revert = () => split.revert();
              break;
            }
            case 'clip':
              gsap.fromTo(
                host,
                { clipPath: 'inset(100% 0% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', delay, scrollTrigger, clearProps: 'clipPath' },
              );
              break;
            case 'stagger':
              gsap.from(host.querySelectorAll('[data-reveal]'), {
                opacity: 0,
                y: 40,
                duration: 1.1,
                ease: 'expo.out',
                stagger: 0.08,
                delay,
                scrollTrigger,
                clearProps: 'transform,opacity',
              });
              break;
            default:
              gsap.from(host, {
                opacity: 0,
                y: 40,
                duration: 1.1,
                ease: 'expo.out',
                delay,
                scrollTrigger,
                clearProps: 'transform,opacity',
              });
          }
        }, host);
        const prev = revert;
        revert = () => {
          prev?.();
          ctx.revert();
        };
      });
    });
  }
}
