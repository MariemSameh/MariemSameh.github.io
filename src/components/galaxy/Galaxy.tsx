import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Building2, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { scrollToId } from '../../lib/scroll';
import { ChapterHeading } from '../chrome/ChapterHeading';
import { GithubIcon } from '../chrome/BrandIcons';
import { ProjectWorld } from './ProjectWorld';

/** Orbital map: each featured project is a planet; clicking travels to its world. */
function GalaxyMap({ reduced }: { reduced: boolean }) {
  return (
    <nav aria-label="Project worlds" className="relative mx-auto mt-14 max-w-5xl">
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-mist/25 to-transparent" />
      <ol className="relative grid grid-cols-3 gap-3">
        {PROJECTS.map((p, i) => (
          <li key={p.slug} className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                sound.whoosh();
                scrollToId(`world-${p.slug}`, { focus: false });
              }}
              onPointerEnter={() => sound.hover()}
              className="group flex flex-col items-center gap-3 text-center"
              data-cursor="Travel"
            >
              <span className="relative grid h-20 w-20 place-items-center sm:h-28 sm:w-28">
                <span aria-hidden="true" className="absolute inset-0 rounded-full border border-dashed opacity-40 transition group-hover:opacity-100" style={{ borderColor: p.theme.accent, animation: reduced ? undefined : `spin-slow ${24 + i * 8}s linear infinite` }}>
                  <span className="absolute top-1/2 -left-1 h-2 w-2 rounded-full" style={{ background: p.theme.accent2 }} />
                </span>
                <span
                  aria-hidden="true"
                  className="h-11 w-11 rounded-full transition-transform duration-500 group-hover:scale-125 sm:h-14 sm:w-14"
                  style={{ background: `radial-gradient(circle at 30% 30%, #fff8, ${p.theme.accent} 35%, ${p.theme.accent2} 75%, #070A13)`, boxShadow: `0 0 40px -4px ${p.theme.accent}` }}
                />
              </span>
              <span>
                <span className="block font-mono text-[10px] tracking-[0.2em] text-mist">{p.index}</span>
                <span className="block font-display text-xs font-semibold sm:text-sm">{p.name}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Satellites() {
  const [open, setOpen] = useState(0);
  const p = PROFESSIONAL_PRODUCTS[open]!;
  return (
    <section aria-labelledby="missions-title" className="container-x py-20 md:py-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
        <div data-reveal>
          <p className="eyebrow flex items-center gap-2">
            <Building2 size={13} aria-hidden="true" /> Professional missions
          </p>
          <h3 id="missions-title" className="mt-4 font-display text-[clamp(1.7rem,3.6vw,2.8rem)] leading-tight font-semibold">
            Production platforms at <span className="text-gradient">STONE Middle East</span>
          </h3>
          <p className="mt-4 max-w-md leading-relaxed text-mist">Four products I work on as an employee since September 2025. Public information only: no internal screenshots or metrics.</p>
          <ul className="mt-8 space-y-2" role="tablist" aria-label="Professional products">
            {PROFESSIONAL_PRODUCTS.map((x, i) => (
              <li key={x.name}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={open === i}
                  onClick={() => {
                    sound.click();
                    setOpen(i);
                  }}
                  className={`flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition ${open === i ? 'border-electric/50 bg-electric/8' : 'border-transparent hover:border-mist/15'}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${open === i ? 'bg-cyan shadow-[0_0_12px_#55E6F2]' : 'bg-mist/40'}`} aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block font-semibold">{x.name}</span>
                    <span className="block text-xs text-mist">{x.kind}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <AnimatePresence mode="wait">
          <motion.article key={p.name} role="tabpanel" initial={{ opacity: 0, y: 16, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="glass glow-border holo-scan relative overflow-hidden rounded-[2rem] p-7 sm:p-10">
            <div aria-hidden="true" className="absolute -top-24 -right-24 h-64 w-64 rounded-full border border-cyan/15">
              <div className="absolute inset-8 rounded-full border border-violet/20" />
              <div className="absolute inset-16 rounded-full bg-electric/10 blur-xl" />
            </div>
            <p className="font-mono text-[10px] tracking-[0.25em] text-cyan uppercase">Mission · {p.kind}</p>
            <h4 className="mt-3 font-display text-3xl font-semibold">{p.name}</h4>
            <p className="mt-5 text-lg leading-relaxed text-ink/90">{p.contribution}</p>
            <ul className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn mt-8" data-cursor="Visit">
                Visit {p.name} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : (
              <p className="mt-8 text-xs text-dim">No public link available for this product.</p>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      <div className="mt-20" data-reveal>
        <p className="eyebrow">Training & team moons</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {SIDE_PROJECTS.map((s) => (
            <li key={s.name} className="group relative overflow-hidden rounded-[1.75rem] border border-mist/10 bg-deep/40 p-6 transition hover:border-violet/40">
              <span aria-hidden="true" className="absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-[radial-gradient(circle_at_30%_30%,#B79BFF,#4D8DFF_60%,transparent_70%)] opacity-30 transition-transform duration-700 group-hover:scale-125" />
              <p className="font-mono text-[10px] tracking-[0.2em] text-violet uppercase">{s.context}</p>
              <h4 className="mt-2 font-display text-xl font-semibold">{s.name}</h4>
              <p className="mt-2 text-sm leading-relaxed text-mist">{s.description}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {s.stack.map((t) => (
                  <li key={t} className="chip !text-[10px]">
                    {t}
                  </li>
                ))}
              </ul>
              {(s.repoUrl || s.liveUrl) && (
                <div className="relative mt-5 flex flex-wrap gap-2">
                  {s.liveUrl && (
                    <a href={s.liveUrl} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
                      Live demo <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                  {s.repoUrl && (
                    <a href={s.repoUrl} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
                      <GithubIcon size={13} /> Repository
                    </a>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Chapter 05 · Project Galaxy. */
export function Galaxy({ reduced }: { reduced: boolean }) {
  return (
    <section id="galaxy" aria-labelledby="galaxy-title" className="relative pt-24 md:pt-32">
      <div className="container-x">
        <ChapterHeading
          id="galaxy-title"
          number="05"
          kicker="Project Galaxy"
          align="center"
          title={
            <>
              Three worlds I built <span className="text-gradient">from the schema up.</span>
            </>
          }
          lead="Each project is its own world with its own light. Travel to one, then open the full case study: the problem, the architecture, the decisions and real screens."
        />
        <GalaxyMap reduced={reduced} />
      </div>
      {PROJECTS.map((p, i) => (
        <ProjectWorld key={p.slug} project={p} reduced={reduced} flip={i % 2 === 1} />
      ))}
      <Satellites />
    </section>
  );
}
