import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { sound } from './audio';

function subscribeMedia(query: string) {
  return (cb: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', cb);
    return () => mql.removeEventListener('change', cb);
  };
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(subscribeMedia(query), () => window.matchMedia(query).matches, () => false);
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
/** True on devices with a precise, hovering pointer (mouse / trackpad). */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');

export function useSound(): boolean {
  return useSyncExternalStore(
    (cb) => sound.subscribe(cb),
    () => sound.on,
    () => false,
  );
}

/** True once the element has come within `margin` of the viewport (stays true). */
export function useInView<T extends Element>(margin = '200px', once = true) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin, once]);
  return [ref, inView] as const;
}

/** Visible-in-viewport flag that toggles both ways (for pausing render loops). */
export function useVisible<T extends Element>(margin = '0px') {
  return useInView<T>(margin, false);
}
