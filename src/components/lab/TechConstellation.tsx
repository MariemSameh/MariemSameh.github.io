import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { TECH_LINKS, TECH_NODES, TECH_USED_IN } from '../../content/lab';
import type { TechNode } from '../../content/types';
import { sound } from '../../lib/audio';
import { useReducedMotion } from '../../lib/hooks';

const GROUPS: { id: TechNode['group']; label: string; color: string; cx: number; cy: number }[] = [
  { id: 'backend', label: 'Backend & APIs', color: '#4D8DFF', cx: 50, cy: 44 },
  { id: 'language', label: 'Languages', color: '#55E6F2', cx: 15, cy: 24 },
  { id: 'data', label: 'Data', color: '#7FA8FF', cx: 16, cy: 72 },
  { id: 'ai', label: 'AI', color: '#E7C77A', cx: 85, cy: 22 },
  { id: 'frontend', label: 'Frontend', color: '#8FF3FA', cx: 86, cy: 56 },
  { id: 'practice', label: 'Practices', color: '#9565FF', cx: 50, cy: 85 },
  { id: 'tooling', label: 'Tooling', color: '#B79BFF', cx: 85, cy: 84 },
];

const W = 1000;
const H = 660;

/** Deterministic clustered layout: each group forms a small ring around its centre. */
function layout() {
  const pos: Record<string, { x: number; y: number }> = {};
  for (const g of GROUPS) {
    const nodes = TECH_NODES.filter((n) => n.group === g.id);
    const r = nodes.length <= 1 ? 0 : 30 + nodes.length * 8;
    nodes.forEach((n, i) => {
      const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2 + (g.cx > 50 ? 0.4 : 0);
      pos[n.id] = { x: (g.cx / 100) * W + Math.cos(a) * r * 1.35, y: (g.cy / 100) * H + Math.sin(a) * r * 0.72 };
    });
  }
  return pos;
}

export function TechConstellation() {
  const pos = useMemo(layout, []);
  const [selected, setSelected] = useState<string>('aspnet');
  const [hover, setHover] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const focusId = hover ?? selected;
  const node = TECH_NODES.find((n) => n.id === selected)!;
  const group = GROUPS.find((g) => g.id === node.group)!;
  const neighbors = useMemo(() => {
    const s = new Set<string>();
    for (const [a, b] of TECH_LINKS) {
      if (a === focusId) s.add(b);
      if (b === focusId) s.add(a);
    }
    return s;
  }, [focusId]);
  const colorOf = (n: TechNode) => GROUPS.find((g) => g.id === n.group)!.color;

  const pick = (id: string) => {
    sound.click();
    setSelected(id);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="relative overflow-hidden rounded-3xl border border-mist/10 bg-void/40">
        <div className="thin-scrollbar overflow-x-auto" data-lenis-prevent>
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[640px]" role="group" aria-label="Technology constellation">
            <defs>
              <radialGradient id="node-glow">
                <stop offset="0" stopColor="#fff" stopOpacity=".9" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
            </defs>
            {GROUPS.map((g) => {
              const ys = TECH_NODES.filter((n) => n.group === g.id).map((n) => pos[n.id]!.y);
              return (
              <text key={g.id} x={(g.cx / 100) * W} y={Math.min(...ys) - 22} textAnchor="middle" className="font-mono text-[11px] tracking-[0.2em] uppercase" fill={g.color} opacity={0.55}>
                {g.label}
              </text>
              );
            })}
            {TECH_LINKS.map(([a, b]) => {
              const p = pos[a]!;
              const q = pos[b]!;
              const lit = a === focusId || b === focusId;
              return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={lit ? '#55E6F2' : 'rgb(166 178 204 / .14)'} strokeWidth={lit ? 1.6 : 1} strokeDasharray={lit ? '5 5' : undefined} style={lit && !reduced ? { animation: 'dash 1.2s linear infinite' } : undefined} />;
            })}
            {TECH_NODES.map((n, i) => {
              const p = pos[n.id]!;
              const c = colorOf(n);
              const isSel = n.id === selected;
              const lit = n.id === focusId || neighbors.has(n.id);
              const r = isSel ? 9 : 6;
              return (
                <g
                  key={n.id}
                  transform={`translate(${p.x} ${p.y})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${n.label}: ${n.role}`}
                  onClick={() => pick(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pick(n.id);
                    }
                  }}
                  onPointerEnter={() => {
                    setHover(n.id);
                    sound.hover();
                  }}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(n.id)}
                  onBlur={() => setHover(null)}
                  className="cursor-pointer outline-none [&:focus-visible_circle.ring]:stroke-cyan"
                  opacity={focusId && !lit ? 0.42 : 1}
                  style={{ transition: 'opacity .3s' }}
                  data-cursor="Inspect"
                >
                  <g style={!reduced ? { animation: `float ${6 + (i % 5)}s ease-in-out ${(i % 7) * 0.4}s infinite` } : undefined}>
                    <circle r={r * 3.2} fill={c} opacity={lit ? 0.16 : 0.06} />
                    <circle className="ring" r={r + 4} fill="none" stroke={isSel ? c : 'transparent'} strokeWidth="1.2" />
                    <circle r={r} fill={c} style={{ filter: `drop-shadow(0 0 ${lit ? 10 : 4}px ${c})` }} />
                    <text y={r + 17} textAnchor="middle" className="font-sans text-[13px] font-semibold" fill={lit ? '#F4F6FF' : '#A6B2CC'}>
                      {n.label}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-dim">Click a star · lines connect technologies used together</p>
      </div>

      <AnimatePresence mode="wait">
        <motion.aside key={node.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="glass self-start rounded-3xl p-6" aria-live="polite">
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: group.color }}>
            {group.label}
          </p>
          <h4 className="mt-2 font-display text-2xl font-semibold">{node.label}</h4>
          <p className="mt-3 text-sm leading-relaxed text-mist">{node.role}</p>
          <h5 className="mt-5 mb-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Used in</h5>
          <ul className="flex flex-wrap gap-1.5">
            {(TECH_USED_IN[node.id] ?? []).map((p) => (
              <li key={p} className="chip !text-[11px] !text-ink/90">
                {p}
              </li>
            ))}
          </ul>
          <h5 className="mt-5 mb-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Connected to</h5>
          <ul className="flex flex-wrap gap-1.5">
            {TECH_LINKS.filter(([a, b]) => a === node.id || b === node.id).map(([a, b]) => {
              const other = TECH_NODES.find((n) => n.id === (a === node.id ? b : a))!;
              return (
                <li key={other.id}>
                  <button type="button" onClick={() => pick(other.id)} className="chip !text-[11px] hover:!border-cyan/50 hover:text-ink">
                    {other.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.aside>
      </AnimatePresence>
    </div>
  );
}
