import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { gsap as Gsap } from 'gsap';
import type { SplitText as SplitTextType } from 'gsap/SplitText';
import type Lenis from 'lenis';

export interface MotionKit {
  readonly gsap: typeof Gsap;
  readonly SplitText: typeof SplitTextType;
}

/**
 * Single entry point for motion.
 *
 * - Knows the reduced-motion preference and whether the device has a fine pointer.
 * - Loads GSAP + ScrollTrigger + SplitText lazily (they drive below-the-fold effects only).
 * - Runs Lenis smooth scrolling on fine-pointer devices, synced with ScrollTrigger.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;

  private readonly reducedQuery = this.win?.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly fineQuery = this.win?.matchMedia('(hover: hover) and (pointer: fine)');

  readonly reducedMotion = signal(this.reducedQuery?.matches ?? false);
  readonly finePointer = signal(this.fineQuery?.matches ?? false);
  /** Becomes true once the intro loader has finished (or was skipped). */
  readonly introDone = signal(false);

  private kitPromise?: Promise<MotionKit>;
  private refreshFn?: () => void;
  private lenis?: Lenis;
  gsapReady = false;

  constructor() {
    const onReduced = (e: MediaQueryListEvent) => this.reducedMotion.set(e.matches);
    const onFine = (e: MediaQueryListEvent) => this.finePointer.set(e.matches);
    this.reducedQuery?.addEventListener('change', onReduced);
    this.fineQuery?.addEventListener('change', onFine);
    inject(DestroyRef).onDestroy(() => {
      this.reducedQuery?.removeEventListener('change', onReduced);
      this.fineQuery?.removeEventListener('change', onFine);
      this.lenis?.destroy();
    });
  }

  /** GSAP with ScrollTrigger + SplitText registered, loaded once on demand. */
  load(): Promise<MotionKit> {
    this.kitPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/SplitText')]).then(
      ([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
        gsap.registerPlugin(ScrollTrigger, SplitText);
        this.refreshFn = () => ScrollTrigger.refresh();
        this.gsapReady = true;
        return { gsap, SplitText };
      },
    );
    return this.kitPromise;
  }

  /** Smooth scrolling for mouse/trackpad users only. Touch keeps native scrolling. */
  async startSmoothScroll(): Promise<void> {
    if (this.lenis || this.reducedMotion() || !this.finePointer()) return;
    const [{ default: LenisCtor }, { gsap }, { ScrollTrigger }] = await Promise.all([
      import('lenis'),
      this.load(),
      import('gsap/ScrollTrigger'),
    ]);
    const lenis = new LenisCtor({ lerp: 0.1, anchors: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    this.lenis = lenis;
  }

  refreshScrollTriggers(): void {
    this.refreshFn?.();
  }

  /** Lock / unlock page scrolling (e.g. while a menu is open). */
  lockScroll(locked: boolean): void {
    if (this.lenis) {
      if (locked) this.lenis.stop();
      else this.lenis.start();
    }
    this.doc.documentElement.style.overflow = locked ? 'hidden' : '';
  }

  scrollToTop(): void {
    if (this.lenis) this.lenis.scrollTo(0, { immediate: this.reducedMotion() });
    else this.win?.scrollTo({ top: 0, behavior: this.reducedMotion() ? 'auto' : 'smooth' });
  }

  /** Scroll to a section id, honouring reduced motion, and move focus there. */
  scrollToId(id: string): boolean {
    const el = this.doc.getElementById(id);
    if (!el) return false;
    if (this.lenis) {
      this.lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: this.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    return true;
  }
}
