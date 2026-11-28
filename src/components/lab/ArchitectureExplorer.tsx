import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Play, RotateCcw } from 'lucide-react';
import { ARCHITECTURES } from '../../content/lab';
import { sound } from '../../lib/audio';
import { useReducedMotion } from '../../lib/hooks';
import { ProjectSwitch } from './ProjectSwitch';

const LAYER_TINTS = ['#55E6F2', '#4D8DFF', '#6F7BFF', '#9565FF', '#B48CFF', '#C9B6FF'];

export function ArchitectureExplorer() {
  const [archIndex, setArchIndex] = useState(0);
  const arch = ARCHITECTURES[archIndex]!;
  const [selected, setSelected] = useState(arch.layers[0]!.id);
  const [step, setStep] = useState(-1);
  const timer = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const layer = arch.layers.find((l) => l.id === selected) ?? arch.layers[0]!;
  const traceLayer = step >= 0 ? arch.trace.steps[step]?.layer : null;

  useEffect(() => {
    setSelected(arch.layers[0]!.id);
    setStep(-1);
  }, [arch]);

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  const runTrace = () => {
    if (timer.current) window.clearInterval(timer.current);
    sound.whoosh();
    let i = 0;
    setStep(0);
    setSelected(arch.trace.steps[0]!.layer);
    timer.current = window.setInterval(
      () => {
        i += 1;
        if (i >= arch.trace.steps.length) {
          if (timer.current) window.clearInterval(timer.current);
          timer.current = null;
          return;
        }
        sound.hover();
        setStep(i);
        setSelected(arch.trace.steps[i]!.layer);
      },
      reduced ? 1600 : 1300,
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
      <div>
        <ProjectSwitch options={ARCHITECTURES.map((a) => ({ slug: a.projectSlug, label: a.title.split(' · ')[0]! }))} value={archIndex} onChange={setArchIndex} label="Architecture of" />
        <p className="mt-4 text-sm text-mist">{arch.caption}</p>

        {/* Isometric layer stack */}
        <div className="relative mt-6 [perspective:1400px]">
          <ol className="relative space-y-2.5 [transform:rotateX(14deg)] [transform-style:preserve-3d]" aria-label="Layers, top to bottom">
            {arch.layers.map((l, i) => {
              const active = l.id === selected;
              const tracing = traceLayer === l.id;
              const tint = LAYER_TINTS[i % LAYER_TINTS.length]!;
              return (
                <li key={l.id} style={{ transform: `translateZ(${active ? 24 : 0}px)`, transition: 'transform .5s cubic-bezier(.16,1,.3,1)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      sound.click();
                      setSelected(l.id);
                    }}
                    aria-pressed={active}
                    className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-all duration-300"
                    style={{
                      borderColor: active ? `${tint}99` : 'rgb(166 178 204 / .12)',
                      background: active ? `linear-gradient(100deg, ${tint}26, rgb(16 24 43 / .7))` : 'rgb(16 24 43 / .55)',
                      boxShadow: active ? `0 18px 50px -20px ${tint}` : undefined,
                    }}
                    data-cursor="Inspect"
                  >
                    <span className="font-mono text-[10px] text-mist">L{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-semibold sm:text-base">{l.name}</span>
                      <span className="block font-mono text-[11px]" style={{ color: tint }}>
                        {l.tech}
                      </span>
                    </span>
                    <span className="hidden max-w-[45%] truncate text-xs text-mist sm:block">{l.components.slice(0, 2).join(' · ')}</span>
                    {tracing && !reduced && (
                      <motion.span
                        layoutId="packet"
                        className="absolute top-1/2 right-4 h-3 w-3 -translate-y-1/2 rounded-full"
                        style={{ background: tint, boxShadow: `0 0 18px 4px ${tint}` }}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={runTrace} className="btn btn-primary !min-h-10 !text-xs" data-cursor="Trace">
            <Play size={14} aria-hidden="true" /> {arch.trace.title}
          </button>
          {step >= 0 && (
            <button type="button" onClick={() => setStep(-1)} className="btn !min-h-10 !text-xs">
              <RotateCcw size={14} aria-hidden="true" /> Reset
            </button>
          )}
        </div>
        <div aria-live="polite" className="mt-4 min-h-[3.5rem]">
          {step >= 0 && (
            <p className="rounded-xl border border-cyan/20 bg-cyan/5 p-3 font-mono text-xs leading-relaxed text-ink/90">
              <span className="text-cyan">
                step {step + 1}/{arch.trace.steps.length} ·{' '}
              </span>
              {arch.trace.steps[step]?.text}
            </p>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={`${arch.projectSlug}-${layer.id}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="glass holo-scan relative self-start overflow-hidden rounded-3xl p-6 sm:p-7 lg:sticky lg:top-24"
          aria-live="polite"
        >
          <p className="eyebrow">Layer · {layer.tech}</p>
          <h4 className="mt-2 font-display text-2xl font-semibold">{layer.name}</h4>
          <p className="mt-4 leading-relaxed text-mist">{layer.responsibility}</p>
          <h5 className="mt-6 mb-2.5 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Components</h5>
          <ul className="flex flex-wrap gap-2">
            {layer.components.map((c) => (
              <li key={c} className="chip !text-[11px] !text-ink/90">
                {c}
              </li>
            ))}
          </ul>
          <h5 className="mt-6 mb-2.5 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Rules it enforces</h5>
          <ul className="space-y-2">
            {layer.rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                {r}
              </li>
            ))}
          </ul>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
