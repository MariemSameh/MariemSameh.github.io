import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { sound } from '../../lib/audio';
import { scrollToTop } from '../../lib/scroll';

/** Appears after the first screen; its ring shows how far through the story you are. */
const C = 2 * Math.PI * 20;

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? scrollY / max : 0;
        ringRef.current?.setAttribute('stroke-dashoffset', String(C * (1 - p)));
        setVisible(p > 0.06);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', on);
    };
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        sound.whoosh();
        scrollToTop();
        document.querySelector<HTMLElement>('#portal h1')?.focus({ preventScroll: true });
      }}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      data-cursor="Top"
      className={`group fixed right-4 bottom-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-deep/90 transition-all duration-500 sm:right-6 sm:bottom-6 ${visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'}`}
    >
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="rgb(166 178 204 / .18)" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="20" fill="none" stroke="url(#btt)" strokeWidth="1.5" strokeDasharray={C} ref={ringRef} strokeDashoffset={C} strokeLinecap="round" />
        <defs>
          <linearGradient id="btt">
            <stop offset="0" stopColor="#55E6F2" />
            <stop offset="1" stopColor="#9565FF" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp size={18} className="transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
    </button>
  );
}
