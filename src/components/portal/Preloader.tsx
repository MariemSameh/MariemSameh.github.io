import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PROFILE } from '../../content/profile';

/**
 * Real preloading: progress advances only as actual work completes
 * (display font, portrait decode, and the 3D chunk when WebGL is available).
 * A slow or failed task never blocks the site for more than 6 seconds.
 */
export function Preloader({ tasks, onDone }: { tasks: readonly (() => Promise<unknown>)[]; onDone: () => void }) {
  const [done, setDone] = useState(0);
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const total = tasks.length;

  useEffect(() => {
    let finished = 0;
    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      window.setTimeout(onDone, 350);
    };
    tasks.forEach((task) => {
      task()
        .catch(() => undefined)
        .finally(() => {
          finished += 1;
          setDone(finished);
          if (finished === total) finish();
        });
    });
    const guard = window.setTimeout(finish, 6000);
    return () => window.clearTimeout(guard);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smoothly approach the real value.
  useEffect(() => {
    const target = total ? (done / total) * 100 : 100;
    let raf = 0;
    const tick = () => {
      const s = shownRef.current;
      const next = Math.abs(target - s) < 0.5 ? target : s + (target - s) * 0.2;
      shownRef.current = next;
      setShown(next);
      if (next !== target) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done, total]);

  const pct = Math.round(shown);
  return (
    <motion.div
      className="fixed inset-0 z-[90] grid place-items-center bg-void"
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      role="status"
      aria-live="polite"
      aria-label={`Loading the digital frontier, ${pct} percent`}
    >
      <div className="flex flex-col items-center gap-7">
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="46" fill="none" stroke="rgb(166 178 204 / .12)" strokeWidth="1" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="url(#pl)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={289}
              strokeDashoffset={289 * (1 - shown / 100)}
            />
            <defs>
              <linearGradient id="pl">
                <stop offset="0" stopColor="#55E6F2" />
                <stop offset="1" stopColor="#9565FF" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-3 rounded-full border border-dashed border-mist/15" style={{ animation: 'spin-slow 14s linear infinite' }} />
          <div className="absolute inset-0 grid place-items-center font-mono text-sm text-ink tabular-nums">{pct}%</div>
        </div>
        <div className="text-center">
          <p className="font-display text-sm tracking-[0.4em] text-ink">{PROFILE.shortName.toUpperCase()}</p>
          <p className="mt-2 font-mono text-[10px] tracking-[0.3em] text-mist uppercase">Calibrating the frontier</p>
        </div>
      </div>
    </motion.div>
  );
}
