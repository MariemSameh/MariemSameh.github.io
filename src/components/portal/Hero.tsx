import { useEffect, useRef } from 'react';
import { ArrowDown, Download, TerminalSquare } from 'lucide-react';
import { PROFILE, TAGLINE } from '../../content/profile';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { Magnetic } from '../chrome/Magnetic';

const NAME_LINES = ['MARIEM', 'SAMEH'];

/** Splits a word into letters that each carry an index for staggered CSS entrance. */
const GRADIENT = ['#55E6F2', '#4D8DFF', '#9565FF'];

/** Interpolates the brand gradient for letter i of n. */
function letterColor(i: number, n: number) {
  const t = n <= 1 ? 0 : i / (n - 1);
  const seg = t < 0.5 ? 0 : 1;
  const local = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const a = GRADIENT[seg]!;
  const b = GRADIENT[seg + 1]!;
  const mix = (k: number) => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - local) + parseInt(b.slice(k, k + 2), 16) * local);
  return `rgb(${mix(1)} ${mix(3)} ${mix(5)})`;
}

function KineticWord({ text, offset, play, gradient = false }: { text: string; offset: number; play: boolean; gradient?: boolean }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
      {[...text].map((ch, i) => (
        <span
          key={i}
          className="kinetic-letter inline-block"
          style={{
            transitionDelay: `${(offset + i) * 42}ms`,
            transform: play ? 'translate3d(0,0,0) rotate(0)' : 'translate3d(0,110%,0) rotate(8deg)',
            opacity: play ? 1 : 0,
            color: gradient ? letterColor(i, text.length) : undefined,
            textShadow: gradient ? '0 0 40px rgb(77 141 255 / .35)' : undefined,
          }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

/**
 * Chapter 01 · The Portal. Kinetic name, role, and a holographic portrait whose
 * layers react to the pointer in 3D.
 */
export function Hero({ play, reduced }: { play: boolean; reduced: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || reduced || !matchMedia('(hover: hover)').matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = e.clientX / innerWidth - 0.5;
        const y = e.clientY / innerHeight - 0.5;
        el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${(x * 100 + 50).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100 + 50).toFixed(1)}%`);
      });
    };
    addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onMove);
    };
  }, [reduced]);

  const fade = (delay: number) => ({
    style: {
      transition: 'opacity 1s cubic-bezier(.16,1,.3,1), transform 1s cubic-bezier(.16,1,.3,1), filter 1s',
      transitionDelay: `${delay}ms`,
      opacity: play ? 1 : 0,
      transform: play ? 'none' : 'translateY(22px)',
      filter: play ? 'none' : 'blur(6px)',
    },
  });

  return (
    <section id="portal" aria-labelledby="portal-title" className="relative flex min-h-[100svh] items-center overflow-hidden pt-[var(--header-h)]">
      {/* Volumetric light beam */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-1/3 left-1/2 h-[140%] w-[60rem] -translate-x-1/2 rotate-[18deg] bg-[conic-gradient(from_180deg_at_50%_0%,transparent_45%,rgb(77_141_255/0.10)_50%,transparent_55%)] blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[-10%] bottom-[-20%] h-[38rem] w-[38rem] rounded-full bg-violet/10 blur-[120px]" />

      <div className="container-x relative grid items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-8">
        <div className="relative z-10 min-w-0">
          <p className="eyebrow mb-6 flex items-center gap-3" {...fade(100)}>
            <span className="h-px w-10 bg-gradient-to-r from-cyan to-transparent" />
            Chapter 01 · The Portal
          </p>

          <h1 id="portal-title" tabIndex={-1} className="font-display text-[clamp(2.9rem,12.5vw,6.2rem)] leading-[0.9] font-bold tracking-[-0.03em] whitespace-nowrap sm:text-[clamp(3.4rem,8.6vw,7.4rem)] lg:text-[clamp(4rem,6.9vw,8rem)]">
            <span className="sr-only">{PROFILE.fullName}, {PROFILE.title}</span>
            <KineticWord text={NAME_LINES[0]!} offset={0} play={play} />
            <KineticWord text={NAME_LINES[1]!} offset={6} play={play} gradient />
          </h1>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2" {...fade(650)}>
            <span className="font-display text-[clamp(1rem,2.1vw,1.4rem)] font-medium">{PROFILE.title}</span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#55E6F2]" />
            <span className="font-mono text-sm tracking-[0.14em] text-cyan uppercase">{PROFILE.specialty}</span>
          </div>

          <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-mist md:text-lg" {...fade(780)}>
            {PROFILE.intro}
          </p>

          <p className="mt-6 font-display text-sm tracking-[0.3em] text-ink/80 uppercase" {...fade(880)}>
            {TAGLINE}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3" {...fade(980)}>
            <Magnetic>
              <button
                type="button"
                className="btn btn-primary"
                data-cursor="Explore"
                onClick={() => {
                  sound.whoosh();
                  navigate('universe');
                }}
              >
                Explore the universe <ArrowDown size={16} aria-hidden="true" />
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                className="btn"
                data-cursor="Open"
                onClick={() => {
                  sound.open();
                  navigate('os:terminal');
                }}
              >
                <TerminalSquare size={16} aria-hidden="true" /> Open terminal
              </button>
            </Magnetic>
            <Magnetic>
              <a href={PROFILE.cvUrl} download={PROFILE.cvFileName} className="btn" data-cursor="Download" onClick={() => sound.click()}>
                <Download size={16} aria-hidden="true" /> Download CV
              </a>
            </Magnetic>
          </div>
        </div>

        {/* Holographic portrait */}
        <div className="relative mx-auto w-full max-w-[25rem] lg:max-w-[27rem]" {...fade(400)}>
          <div
            ref={frameRef}
            className="relative [perspective:1200px]"
            style={{ ['--rx' as string]: '0deg', ['--ry' as string]: '0deg', ['--mx' as string]: '50%', ['--my' as string]: '40%' }}
          >
            <div className="relative transition-transform duration-500 ease-out [transform:rotateX(var(--rx))_rotateY(var(--ry))] [transform-style:preserve-3d]">
              {/* orbit rings */}
              <div aria-hidden="true" className="absolute inset-[-12%] rounded-full border border-cyan/15 [transform:translateZ(-60px)]" style={{ animation: reduced ? undefined : 'spin-slow 40s linear infinite' }}>
                <span className="absolute top-1/2 -left-1 h-2 w-2 rounded-full bg-cyan shadow-[0_0_14px_#55E6F2]" />
              </div>
              <div aria-hidden="true" className="absolute inset-[-4%] rounded-full border border-dashed border-violet/20 [transform:translateZ(-30px)]" style={{ animation: reduced ? undefined : 'spin-slow 60s linear infinite reverse' }}>
                <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_12px_#9565FF]" />
              </div>

              <div className="glow-border holo-scan relative overflow-hidden rounded-[2rem] bg-deep shadow-[0_40px_120px_-30px_rgb(77_141_255/0.55)] [transform:translateZ(20px)]">
                <picture>
                  <source media="(max-width: 640px)" srcSet={PROFILE.photo.srcSmall} type="image/webp" />
                  <img
                    src={PROFILE.photo.src}
                    alt={PROFILE.photo.alt}
                    width={1100}
                    height={1375}
                    fetchPriority="high"
                    decoding="async"
                    className="block aspect-[4/5] w-full object-cover"
                  />
                </picture>
                {/* light sweep following the pointer */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: 'radial-gradient(circle at var(--mx) var(--my), rgb(85 230 242 / .22), transparent 45%)' }} />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="font-mono text-[10px] tracking-[0.25em] text-cyan uppercase">Currently</p>
                  <p className="mt-1 font-display text-sm">{PROFILE.currently}</p>
                </div>
              </div>

              {/* floating data tags */}
              <div className="absolute top-[8%] -left-[8%] z-10 [transform:translateZ(70px)] max-sm:-left-2" aria-hidden="true">
                <div className="glass rounded-2xl px-3.5 py-2.5" style={{ animation: reduced ? undefined : 'float 7s ease-in-out infinite' }}>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-mist uppercase">Location</p>
                  <p className="text-sm font-semibold">{PROFILE.location}</p>
                </div>
              </div>
              <div className="absolute -right-[7%] bottom-[22%] z-10 [transform:translateZ(90px)] max-sm:-right-2" aria-hidden="true">
                <div className="glass rounded-2xl px-3.5 py-2.5" style={{ animation: reduced ? undefined : 'float 8s ease-in-out 1s infinite' }}>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-mist uppercase">Core stack</p>
                  <p className="text-sm font-semibold">ASP.NET Core · FastAPI</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate('universe')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-mist uppercase hover:text-ink md:flex"
        aria-label="Scroll to chapter 02, the universe"
        {...fade(1300)}
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-mist/20">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-cyan" style={{ animation: reduced ? undefined : 'scan 2s ease-in-out infinite' }} />
        </span>
      </button>
    </section>
  );
}
