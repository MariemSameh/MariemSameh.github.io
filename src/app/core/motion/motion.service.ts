import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import type { gsap as Gsap } from 'gsap';

type GsapApi = typeof Gsap;

/**
 * Single entry point for motion. Knows about the user's reduced-motion
 * preference and whether the device has a fine pointer (mouse/trackpad).
 *
 * GSAP + ScrollTrigger are loaded lazily: they only drive below-the-fold
 * scroll effects, so they stay off the critical rendering path.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;

  private readonly reducedQuery = this.win?.matchMedia('(prefers-reduced-motion: reduce)');
  private readonly fineQuery = this.win?.matchMedia('(hover: hover) and (pointer: fine)');

  readonly reducedMotion = signal(this.reducedQuery?.matches ?? false);
  readonly finePointer = signal(this.fineQuery?.matches ?? false);

  private gsapPromise?: Promise<GsapApi>;
  private refreshFn?: () => void;
  /** True once GSAP has finished loading. */
  gsapReady = false;

  constructor() {
    const onReduced = (e: MediaQueryListEvent) => this.reducedMotion.set(e.matches);
    const onFine = (e: MediaQueryListEvent) => this.finePointer.set(e.matches);
    this.reducedQuery?.addEventListener('change', onReduced);
    this.fineQuery?.addEventListener('change', onFine);
    inject(DestroyRef).onDestroy(() => {
      this.reducedQuery?.removeEventListener('change', onReduced);
      this.fineQuery?.removeEventListener('change', onFine);
    });
  }

  /** GSAP with ScrollTrigger registered, loaded once on demand. */
  loadGsap(): Promise<GsapApi> {
    this.gsapPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      this.refreshFn = () => ScrollTrigger.refresh();
      this.gsapReady = true;
      return gsap;
    });
    return this.gsapPromise;
  }

  refreshScrollTriggers(): void {
    this.refreshFn?.();
  }

  /** Smooth-scroll to a section id, honouring reduced motion. */
  scrollToId(id: string): boolean {
    const el = this.doc.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ behavior: this.reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    // Move keyboard/screen-reader focus to the section too.
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    return true;
  }
}
