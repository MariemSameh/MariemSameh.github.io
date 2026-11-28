import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink, Lock, X } from 'lucide-react';
import { PROJECTS } from '../../content/projects';
import type { GalleryItem, Project } from '../../content/types';
import { sound } from '../../lib/audio';
import { getLenis } from '../../lib/scroll';
import { ui, useUi } from '../../lib/store';
import { useReducedMotion } from '../../lib/hooks';
import { GithubIcon } from '../chrome/BrandIcons';
import { Motif } from './Motif';

function Lightbox({ items, index, onClose, onIndex }: { items: readonly GalleryItem[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const item = items[index]!;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      else if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [index, items.length, onClose, onIndex]);
  return (
    <motion.div className="fixed inset-0 z-[120] flex flex-col bg-void/95 p-4 backdrop-blur-xl sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={item.caption}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-mist">
          {index + 1} / {items.length} · {item.caption}
        </p>
        <button type="button" onClick={onClose} autoFocus aria-label="Close image" className="grid h-10 w-10 place-items-center rounded-full border border-mist/20 hover:border-cyan/60">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-4">
        <img src={item.src} alt={item.alt} width={item.width} height={item.height} className={`max-h-full rounded-xl object-contain shadow-2xl ${item.kind === 'diagram' ? 'bg-white p-2' : ''}`} />
      </div>
      {items.length > 1 && (
        <div className="flex justify-center gap-3">
          <button type="button" className="btn !min-h-10" onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous image">
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" className="btn !min-h-10" onClick={() => onIndex((index + 1) % items.length)} aria-label="Next image">
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.div>
  );
}

function Body({ project, onNavigate }: { project: Project; onNavigate: (slug: string) => void }) {
  const t = project.theme;
  const reduced = useReducedMotion();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const i = PROJECTS.findIndex((p) => p.slug === project.slug);
  const next = PROJECTS[(i + 1) % PROJECTS.length]!;

  return (
    <div style={{ ['--accent' as string]: t.accent }}>
      {/* Header */}
      <header className="relative overflow-hidden border-b border-white/8">
        <div aria-hidden="true" className="absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full blur-[120px]" style={{ background: `rgb(${t.glow} / .2)` }} />
        <div aria-hidden="true" className="absolute top-6 right-4 h-64 w-64 opacity-60 sm:right-16 sm:h-80 sm:w-80">
          <Motif theme={t} reduced={reduced} />
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pt-24 pb-14 sm:px-10">
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>
            Case study {project.index} · {project.category} · {project.period}
          </p>
          <h2 id="case-title" className="mt-4 max-w-3xl font-display text-[clamp(2.4rem,7vw,5rem)] leading-[0.98] font-semibold tracking-tight">
            {project.name}
          </h2>
          {project.nativeName && (
            <p lang="ar" dir="rtl" className="mt-3 text-xl text-mist">
              {project.nativeName}
            </p>
          )}
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/90">{project.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn !text-void" style={{ background: `linear-gradient(110deg, ${t.accent}, ${t.accent2})`, border: 0 }}>
                Open the live app <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
            {project.repoUrl ? (
              <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn">
                <GithubIcon size={15} /> Repository <ExternalLink size={13} aria-hidden="true" />
              </a>
            ) : (
              project.repoNote && (
                <span className="chip !py-2 !text-[11px]">
                  <Lock size={12} aria-hidden="true" /> {project.repoNote}
                </span>
              )
            )}
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl border border-white/8 bg-void/40 p-4">
              <dt className="font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Role</dt>
              <dd className="mt-1 text-sm font-semibold">{project.role}</dd>
            </div>
            {project.facts.slice(0, 3).map((f) => (
              <div key={f.label} className="rounded-2xl border border-white/8 bg-void/40 p-4">
                <dt className="sr-only">{f.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-semibold" style={{ color: t.accent }}>
                    {f.value}
                  </span>
                  <span className="mt-1 block text-xs text-mist">{f.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          {project.team && <p className="mt-4 text-xs text-mist">{project.team}</p>}
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-16 sm:px-10">
        {/* Problem / solution */}
        <section className="grid gap-6 md:grid-cols-2" aria-label="Problem and solution">
          <div className="rounded-3xl border border-white/8 bg-void/40 p-6 sm:p-8">
            <h3 className="font-mono text-[11px] tracking-[0.25em] text-mist uppercase">The problem</h3>
            <p className="mt-4 leading-relaxed text-ink/90">{project.problem}</p>
          </div>
          <div className="rounded-3xl border p-6 sm:p-8" style={{ borderColor: `${t.accent}44`, background: `linear-gradient(160deg, rgb(${t.glow} / .08), transparent)` }}>
            <h3 className="font-mono text-[11px] tracking-[0.25em] uppercase" style={{ color: t.accent }}>
              The solution
            </h3>
            <p className="mt-4 leading-relaxed text-ink/90">{project.solution}</p>
          </div>
        </section>

        {/* Gallery */}
        {project.gallery.length > 0 && (
          <section aria-labelledby="cs-gallery">
            <h3 id="cs-gallery" className="font-display text-2xl font-semibold">
              Real screens
            </h3>
            {project.sourceNote && <p className="mt-2 text-sm text-mist">{project.sourceNote}</p>}
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.gallery.map((g, gi) => (
                <li key={g.src} className={g.kind === 'diagram' ? 'sm:col-span-2 lg:col-span-3' : ''}>
                  <button type="button" onClick={() => setLightbox(gi)} className="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-deep text-left transition hover:border-[color:var(--accent)]" data-cursor="View">
                    <img
                      src={g.src}
                      alt={g.alt}
                      width={g.width}
                      height={g.height}
                      loading="lazy"
                      decoding="async"
                      className={`block w-full transition duration-700 group-hover:scale-[1.03] ${g.kind === 'mobile' ? 'aspect-[16/10] object-contain bg-void/60 py-2' : g.kind === 'diagram' ? 'bg-white object-contain' : 'aspect-[16/10] object-cover object-top'}`}
                    />
                    <span className="block px-4 py-3 text-xs text-mist">{g.caption}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Features & contribution */}
        <section className="grid gap-12 md:grid-cols-2">
          <div>
            <h3 className="font-display text-2xl font-semibold">Key features</h3>
            <ul className="mt-6 space-y-3">
              {project.features.map((f) => (
                <li key={f} className="flex gap-3 leading-relaxed text-ink/90">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: t.accent }} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold">My contribution</h3>
            <ol className="mt-6 space-y-3">
              {project.contributions.map((c, ci) => (
                <li key={c} className="flex gap-3 leading-relaxed text-ink/90">
                  <span className="font-mono text-xs" style={{ color: t.accent }}>
                    {String(ci + 1).padStart(2, '0')}
                  </span>
                  {c}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Architecture */}
        <section aria-labelledby="cs-arch">
          <h3 id="cs-arch" className="font-display text-2xl font-semibold">
            Technical architecture
          </h3>
          <ol className="mt-6 space-y-2">
            {project.architecture.map((layer, li) => (
              <li key={layer.name} className="relative grid gap-3 rounded-2xl border border-white/8 bg-void/40 p-4 sm:grid-cols-[14rem_1fr] sm:items-center" style={{ marginLeft: `${li * 0.75}rem` }}>
                <span className="flex items-center gap-3">
                  <span className="grid h-7 w-7 place-items-center rounded-lg font-mono text-[11px] text-void" style={{ background: li % 2 ? t.accent2 : t.accent }}>
                    {li + 1}
                  </span>
                  <span className="font-semibold">{layer.name}</span>
                </span>
                <ul className="flex flex-wrap gap-1.5">
                  {layer.items.map((it) => (
                    <li key={it} className="chip !text-[11px]">
                      {it}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        {/* Decisions */}
        <section aria-labelledby="cs-decisions">
          <h3 id="cs-decisions" className="font-display text-2xl font-semibold">
            Engineering decisions
          </h3>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {project.decisions.map((d) => (
              <article key={d.title} className="rounded-3xl border border-white/8 bg-void/40 p-6">
                <h4 className="font-semibold" style={{ color: t.accent }}>
                  {d.title}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-mist">{d.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-label="Technologies">
          <h3 className="font-mono text-[11px] tracking-[0.25em] text-mist uppercase">Stack</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.stack.map((s) => (
              <li key={s} className="chip !text-[12px] !text-ink/90">
                {s}
              </li>
            ))}
          </ul>
        </section>

        <button
          type="button"
          onClick={() => {
            sound.whoosh();
            onNavigate(next.slug);
          }}
          className="group flex w-full items-center justify-between gap-6 rounded-3xl border border-white/10 p-6 text-left transition hover:border-[color:var(--accent)] sm:p-8"
          data-cursor="Next"
        >
          <span>
            <span className="block font-mono text-[11px] tracking-[0.25em] text-mist uppercase">Next world</span>
            <span className="mt-2 block font-display text-2xl font-semibold sm:text-3xl">{next.name}</span>
          </span>
          <ArrowRight size={28} className="shrink-0 transition-transform group-hover:translate-x-2" aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>{lightbox !== null && <Lightbox items={project.gallery} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />}</AnimatePresence>
    </div>
  );
}

/**
 * Full-screen case study with a cinematic portal transition. Deep-linkable via
 * `#case/<slug>`; Esc, the close button and the browser back button all close it.
 */
export function CaseStudy() {
  const slug = useUi((s) => s.caseStudy);
  const project = PROJECTS.find((p) => p.slug === slug) ?? null;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  // Deep link on load + back button.
  useEffect(() => {
    const fromHash = () => {
      const m = location.hash.match(/^#case\/([\w-]+)/);
      const s = m?.[1] ?? null;
      if (s !== ui.get().caseStudy) ui.openCaseStudy(s && PROJECTS.some((p) => p.slug === s) ? s : null);
    };
    fromHash();
    window.addEventListener('popstate', fromHash);
    return () => window.removeEventListener('popstate', fromHash);
  }, []);

  useEffect(() => {
    if (!project) return;
    returnFocus.current = (document.activeElement as HTMLElement) ?? null;
    if (!location.hash.startsWith(`#case/${project.slug}`)) history.pushState({ case: project.slug }, '', `#case/${project.slug}`);
    document.documentElement.style.overflow = 'hidden';
    getLenis()?.stop();
    scrollerRef.current?.scrollTo({ top: 0 });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
      getLenis()?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.slug]);

  const close = () => {
    sound.close();
    ui.openCaseStudy(null);
    if (location.hash.startsWith('#case/')) history.replaceState(null, '', '#galaxy');
    window.setTimeout(() => returnFocus.current?.focus?.({ preventScroll: true }), 50);
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="case"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-title"
          className="fixed inset-0 z-[100] bg-void"
          initial={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 50%)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'circle(150% at 50% 50%)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 50%)' }}
          transition={{ duration: reduced ? 0.15 : 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex justify-between p-4 sm:p-6">
            <span className="pointer-events-auto glass rounded-full px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Project Galaxy · {project.name}</span>
            <button type="button" onClick={close} autoFocus aria-label="Close case study" className="glass pointer-events-auto grid h-11 w-11 place-items-center rounded-full hover:border-cyan/60" data-cursor="Close">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div ref={scrollerRef} className="thin-scrollbar h-full overflow-y-auto overscroll-contain" data-lenis-prevent>
            <AnimatePresence mode="wait">
              <motion.div key={project.slug} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, transition: { delay: reduced ? 0 : 0.35, duration: 0.6 } }} exit={{ opacity: 0, y: -20 }}>
                <Body
                  project={project}
                  onNavigate={(s) => {
                    history.replaceState({ case: s }, '', `#case/${s}`);
                    ui.openCaseStudy(s);
                    scrollerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
