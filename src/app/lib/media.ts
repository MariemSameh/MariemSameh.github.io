import { signal, type Signal } from '@angular/core';
import { sound } from './audio';

const cache = new Map<string, Signal<boolean>>();

/** A signal that tracks a CSS media query for the lifetime of the app. */
export function mediaSignal(query: string): Signal<boolean> {
  let s = cache.get(query);
  if (!s) {
    const mql = window.matchMedia(query);
    const w = signal(mql.matches);
    mql.addEventListener('change', (e) => w.set(e.matches));
    s = w.asReadonly();
    cache.set(query, s);
  }
  return s;
}

export const reducedMotion = () => mediaSignal('(prefers-reduced-motion: reduce)');
/** True on devices with a precise, hovering pointer (mouse / trackpad). */
export const finePointer = () => mediaSignal('(hover: hover) and (pointer: fine)');
export const isMobile = () => mediaSignal('(max-width: 767px)');

const soundOn = signal(sound.on);
sound.subscribe((on) => soundOn.set(on));
/** Sound on/off as a signal. */
export const soundSignal = soundOn.asReadonly();

/** Calls back when `el` comes within `margin` of the viewport (once, or toggling when once=false). */
export function observeInView(el: Element, margin: string, cb: (inView: boolean) => void, once = true): () => void {
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        cb(true);
        if (once) io.disconnect();
      } else if (!once) cb(false);
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => io.disconnect();
}
