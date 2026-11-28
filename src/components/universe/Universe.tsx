import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CELESTIAL_BODIES } from '../../content/profile';
import type { CelestialBody } from '../../content/types';
import { sound } from '../../lib/audio';
import { useInView, useVisible } from '../../lib/hooks';
import { navigate } from '../../lib/navigate';
import { hasWebGL } from '../../lib/webgl';
import { ChapterHeading } from '../chrome/ChapterHeading';

const UniverseScene = lazy(() => import('./UniverseScene'));

/** CSS-only orbit system shown when WebGL is unavailable. */
function OrbitFallback({ onSelect }: { onSelect: (b: CelestialBody) => void }) {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="relative aspect-square w-[min(80vw,34rem)]">
        <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle,#55E6F2,#4D8DFF_45%,#9565FF_80%)] shadow-[0_0_80px_20px_rgb(77_141_255/0.45)]" />
        {CELESTIAL_BODIES.map((b, i) => {
          const inset = 30 - i * 5.5;
          return (
            <div key={b.id} className="absolute rounded-full border border-electric/15" style={{ inset: `${inset}%`, animation: `spin-slow ${40 + i * 12}s linear ${-((40 + i * 12) * i) / 6}s infinite` }}>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => onSelect(b)}
                className="absolute top-1/2 -left-3 h-6 w-6 rounded-full"
                style={{ background: b.color, boxShadow: `0 0 24px ${b.color}` }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Chapter 02 · The Universe. A 3D system whose bodies are the site's
 * destinations. The list below the scene is the accessible / mobile navigation
 * and stays in sync with the hovered planet.
 */
export function Universe({ reduced }: { reduced: boolean }) {
  const [sectionRef, nearView] = useInView<HTMLElement>('900px');
  // Creating the WebGL context and compiling shaders blocks the main thread for ~150 ms.
  // On large screens do it in idle time shortly after load, so it never lands mid-scroll.
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (window.innerWidth < 1024) return;
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const t = window.setTimeout(() => (ric ? ric(() => setWarm(true), { timeout: 2000 }) : setWarm(true)), 1200);
    return () => window.clearTimeout(t);
  }, []);
  const near = nearView || warm;
  const [stageRef, visible] = useVisible<HTMLDivElement>('100px');
  const [webgl] = useState(() => hasWebGL());
  const [hovered, setHovered] = useState<number | null>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const progressRef = useRef(0);
  const levelRef = useRef(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      progressRef.current = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight)));
      raf = 0;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('scroll', on);
    };
  }, [sectionRef]);

  // Sound-reactive core: sample the analyser only while the scene is on screen.
  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const loop = () => {
      levelRef.current = sound.level();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  const select = (b: CelestialBody) => {
    sound.whoosh();
    navigate(b.target);
  };

  return (
    <section ref={sectionRef} id="universe" aria-labelledby="universe-title" className="relative py-24 md:py-32">
      <div className="container-x">
        <ChapterHeading
          id="universe-title"
          number="02"
          kicker="The Universe"
          title={
            <>
              Every world here <span className="text-gradient">is a door.</span>
            </>
          }
          lead="Six bodies orbit one core. Hover to inspect a world, click to travel to it. Prefer a list? Every destination is also below."
        />
      </div>

      <div ref={stageRef} className="relative mx-auto mt-6 h-[min(78vh,46rem)] w-full max-w-[110rem] md:mt-10">
        {webgl && near ? (
          <Suspense fallback={<div className="absolute inset-0 grid place-items-center font-mono text-xs text-mist">Rendering the universe…</div>}>
            <div className="absolute inset-0">
              <UniverseScene
                active={visible}
                reduced={reduced}
                progressRef={progressRef}
                levelRef={levelRef}
                labels={labels}
                hovered={hovered}
                setHovered={setHovered}
                onSelect={select}
              />
            </div>
            {/* DOM labels positioned from the 3D scene each frame */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {CELESTIAL_BODIES.map((b, i) => (
                <div
                  key={b.id}
                  ref={(el) => {
                    labels.current[i] = el;
                  }}
                  className="group/label absolute top-0 left-0 opacity-0 transition-opacity duration-300 will-change-transform"
                >
                  <div className="glass flex items-center gap-2 rounded-full px-3 py-1.5 whitespace-nowrap transition-all duration-300 group-data-[active=true]/label:border-cyan/50 group-data-[active=true]/label:shadow-[0_0_30px_-5px_rgb(85_230_242/0.6)]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: b.color, boxShadow: `0 0 8px ${b.color}` }} />
                    <span className="font-mono text-[10px] tracking-[0.18em] uppercase">{b.label}</span>
                  </div>
                  <p className="mt-1.5 hidden text-center text-xs text-mist group-data-[active=true]/label:block">{b.caption}</p>
                </div>
              ))}
            </div>
          </Suspense>
        ) : !webgl ? (
          <OrbitFallback onSelect={select} />
        ) : null}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-void to-transparent" />
      </div>

      <nav aria-label="Universe destinations" className="container-x relative -mt-10 md:-mt-16">
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {CELESTIAL_BODIES.map((b, i) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => select(b)}
                onPointerEnter={() => setHovered(i)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(null)}
                className={`glass group flex h-full w-full items-start gap-3 rounded-2xl p-3.5 text-left transition-all duration-300 hover:-translate-y-0.5 ${hovered === i ? '!border-cyan/45' : ''}`}
                data-cursor="Visit"
              >
                <span className="mt-1 h-3 w-3 shrink-0 rounded-full" style={{ background: b.color, boxShadow: `0 0 14px ${b.color}` }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-sm font-semibold">
                    {b.label}
                    <ArrowUpRight size={14} className="shrink-0 text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-mist">{b.caption}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
