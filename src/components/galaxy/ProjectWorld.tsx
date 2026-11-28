import { useEffect, useRef } from 'react';
import { ArrowUpRight, ExternalLink, Lock, Maximize2 } from 'lucide-react';
import type { Project } from '../../content/types';
import { sound } from '../../lib/audio';
import { ui } from '../../lib/store';
import { GithubIcon } from '../chrome/BrandIcons';
import { Magnetic } from '../chrome/Magnetic';
import { Motif } from './Motif';

/** Holographic preview: real screenshots in tilted device frames, or the architecture as a hologram when none exist. */
function Hologram({ project, reduced }: { project: Project; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const desktop = project.gallery.find((g) => g.kind === 'desktop');
  const mobile = project.gallery.find((g) => g.kind === 'mobile');

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !matchMedia('(hover: hover)').matches) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${(-14 + x * 12).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(6 - y * 8).toFixed(2)}deg`);
    };
    const onLeave = () => {
      el.style.setProperty('--ry', '-14deg');
      el.style.setProperty('--rx', '6deg');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [reduced]);

  return (
    <div ref={ref} className="relative [perspective:1600px]" style={{ ['--ry' as string]: '-14deg', ['--rx' as string]: '6deg' }}>
      <div className="relative transition-transform duration-700 ease-out-expo [transform:rotateY(var(--ry))_rotateX(var(--rx))] [transform-style:preserve-3d]">
        {desktop ? (
          <figure className="glow-border holo-scan relative overflow-hidden rounded-2xl bg-deep shadow-[0_50px_100px_-30px_rgb(var(--glow)/0.55)]">
            <div className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-void/80 px-3" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
              <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
              <span className="h-2 w-2 rounded-full bg-[#28c840]" />
            </div>
            <img src={desktop.src} alt={desktop.alt} width={desktop.width} height={desktop.height} loading="lazy" decoding="async" className="block aspect-[16/10] w-full object-cover object-top" />
            <figcaption className="sr-only">{desktop.caption}</figcaption>
          </figure>
        ) : (
          <div className="glow-border holo-scan relative overflow-hidden rounded-2xl bg-deep/80 p-5 sm:p-6" role="img" aria-label={`${project.name} architecture: ${project.architecture.map((a) => a.name).join(', ')}`}>
            <p className="mb-4 font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: project.theme.accent }}>
              Architecture hologram · from source
            </p>
            <div className="space-y-2.5">
              {project.architecture.map((layer, i) => (
                <div key={layer.name} className="rounded-xl border border-white/10 bg-void/50 p-3" style={{ transform: `translateZ(${(project.architecture.length - i) * 10}px)` }}>
                  <p className="text-sm font-semibold">{layer.name}</p>
                  <p className="mt-1 truncate font-mono text-[10.5px] text-mist">{layer.items.join(' · ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        {mobile && (
          <figure className="absolute -right-4 -bottom-10 w-[28%] overflow-hidden rounded-[1.4rem] border-[3px] border-[#1b2540] bg-deep shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] [transform:translateZ(80px)] sm:-right-8">
            <img src={mobile.src} alt={mobile.alt} width={mobile.width} height={mobile.height} loading="lazy" decoding="async" className="block aspect-[390/844] w-full object-cover object-top" />
          </figure>
        )}
      </div>
    </div>
  );
}

export function ProjectWorld({ project, reduced, flip }: { project: Project; reduced: boolean; flip: boolean }) {
  const t = project.theme;
  return (
    <article
      id={`world-${project.slug}`}
      aria-labelledby={`world-${project.slug}-title`}
      className="relative scroll-mt-24 py-20 md:py-28"
      style={{ ['--glow' as string]: t.glow, ['--accent' as string]: t.accent }}
    >
      {/* World atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className={`absolute top-1/2 h-[42rem] w-[42rem] -translate-y-1/2 rounded-full blur-[130px] ${flip ? '-right-40' : '-left-40'}`} style={{ background: `rgb(${t.glow} / 0.13)` }} />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className={`container-x grid items-center gap-12 lg:gap-16 ${flip ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-[1.15fr_1fr]'}`}>
        <div className={`relative min-w-0 ${flip ? 'lg:order-2' : ''}`} data-reveal>
          <div aria-hidden="true" className="absolute -top-16 h-56 w-56 opacity-80 sm:h-72 sm:w-72" style={{ [flip ? 'right' : 'left']: '-2.5rem' }}>
            <Motif theme={t} reduced={reduced} />
          </div>
          <div className="relative pt-24 sm:pt-28 lg:pt-20">
            <Hologram project={project} reduced={reduced} />
          </div>
        </div>

        <div className={`min-w-0 ${flip ? 'lg:order-1' : ''}`}>
          <div data-reveal className="flex flex-wrap items-center gap-3">
            <span className="font-display text-5xl font-bold text-transparent [-webkit-text-stroke:1px_var(--accent)] sm:text-6xl">{project.index}</span>
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>
              {project.kicker}
            </span>
            {!project.inCv && <span className="chip !border-[color:var(--accent)]/40 !text-[10px]">New · not yet on my CV</span>}
          </div>
          <h3 id={`world-${project.slug}-title`} data-reveal className="mt-4 font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-semibold tracking-tight">
            {project.name}
            {project.nativeName && (
              <span lang="ar" dir="rtl" className="mt-2 block font-sans text-[0.45em] font-medium text-mist">
                {project.nativeName}
              </span>
            )}
          </h3>
          <p data-reveal className="mt-5 text-lg leading-relaxed text-ink/90">
            {project.tagline}
          </p>
          <p data-reveal className="mt-4 leading-relaxed text-mist">
            <span className="font-semibold text-ink/80">The problem · </span>
            {project.problem.split('. ')[0]!.replace(/.$/, '')}.
          </p>

          <dl data-reveal className="mt-7 grid grid-cols-2 gap-3">
            {project.facts.slice(0, 4).map((f) => (
              <div key={f.label} className="rounded-2xl border border-white/8 bg-void/40 p-3.5">
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="block font-display text-xl font-semibold" style={{ color: t.accent }}>
                    {f.value}
                  </span>
                  <span className="mt-1 block text-xs leading-snug text-mist">{f.label}</span>
                </dd>
              </div>
            ))}
          </dl>

          <ul data-reveal className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.stack.map((s) => (
              <li key={s} className="chip !text-[11px]">
                {s}
              </li>
            ))}
          </ul>

          <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => {
                  sound.open();
                  ui.openCaseStudy(project.slug);
                }}
                className="btn !text-void"
                style={{ background: `linear-gradient(110deg, ${t.accent}, ${t.accent2})`, border: 0 }}
                data-cursor="Explore"
              >
                <Maximize2 size={15} aria-hidden="true" /> Open case study
              </button>
            </Magnetic>
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn" data-cursor="Visit">
                Live app <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {project.repoUrl ? (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn" data-cursor="Code">
                <GithubIcon size={15} /> Repository <ExternalLink size={13} aria-hidden="true" />
              </a>
            ) : (
              project.repoNote && (
                <span className="inline-flex items-center gap-2 text-xs text-mist">
                  <Lock size={13} aria-hidden="true" /> {project.repoNote}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
