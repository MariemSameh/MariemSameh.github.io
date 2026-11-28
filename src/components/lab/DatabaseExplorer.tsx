import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Database, KeyRound, Link2 } from 'lucide-react';
import { DB_SCHEMAS } from '../../content/lab';
import type { DbEntity, DbSchema } from '../../content/types';
import { sound } from '../../lib/audio';
import { useIsMobile } from '../../lib/hooks';
import { ProjectSwitch } from './ProjectSwitch';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function anchor(a: Rect, b: Rect) {
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const dx = bc.x - ac.x;
  const dy = bc.y - ac.y;
  if (Math.abs(dx) > Math.abs(dy) * 0.9) {
    const s = Math.sign(dx);
    return { p1: { x: ac.x + (s * a.w) / 2, y: ac.y }, p2: { x: bc.x - (s * b.w) / 2, y: bc.y }, horizontal: true };
  }
  const s = Math.sign(dy);
  return { p1: { x: ac.x, y: ac.y + (s * a.h) / 2 }, p2: { x: bc.x, y: bc.y - (s * b.h) / 2 }, horizontal: false };
}

function KeyBadge({ k }: { k?: string }) {
  if (!k) return <span className="w-9" />;
  const color = k.includes('PK') ? '#FBBF24' : k === 'FK' ? '#55E6F2' : '#9565FF';
  return (
    <span className="w-9 shrink-0 font-mono text-[9px] font-bold" style={{ color }}>
      {k}
    </span>
  );
}

function EntityDetail({ schema, entity }: { schema: DbSchema; entity: DbEntity }) {
  const rels = schema.relations.filter((r) => r.from === entity.id || r.to === entity.id);
  return (
    <motion.aside
      key={entity.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="glass rounded-3xl p-5 sm:p-6"
      aria-live="polite"
    >
      <p className="eyebrow flex items-center gap-2">
        <Database size={12} aria-hidden="true" /> {entity.store ?? entity.group}
      </p>
      <h4 className="mt-2 font-mono text-xl font-semibold">{entity.name}</h4>
      <ul className="mt-4 divide-y divide-mist/8 rounded-xl border border-mist/10 bg-void/40">
        {entity.fields.map((f) => (
          <li key={f.name} className="flex items-baseline gap-2 px-3 py-2">
            <KeyBadge k={f.key} />
            <span className="min-w-0 flex-1 font-mono text-[12px] text-ink">{f.name}</span>
            <span className="font-mono text-[11px] text-mist">{f.type}</span>
            {f.note && <span className="hidden w-full pl-11 text-[11px] text-dim sm:block">{f.note}</span>}
          </li>
        ))}
      </ul>
      {rels.length > 0 && (
        <>
          <h5 className="mt-5 mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">
            <Link2 size={12} aria-hidden="true" /> Relationships
          </h5>
          <ul className="space-y-1.5">
            {rels.map((r) => (
              <li key={`${r.from}-${r.to}`} className="font-mono text-[12px]">
                <span className="text-ink">{r.from}</span> <span className="text-cyan">{r.cardinality}</span> <span className="text-ink">{r.to}</span> <span className="text-dim">· {r.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </motion.aside>
  );
}

function Diagram({ schema, selected, onSelect }: { schema: DbSchema; selected: string; onSelect: (id: string) => void }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement | null>());
  const [rects, setRects] = useState<Record<string, Rect>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const maxY = Math.max(...schema.entities.map((e) => e.y));
  const height = maxY > 60 ? 640 : 380;

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const next: Record<string, Rect> = {};
      cardRefs.current.forEach((el, id) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        next[id] = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
      });
      setRects(next);
      setSize({ w: b.width, h: b.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [schema]);

  const related = new Set<string>([selected]);
  for (const r of schema.relations) {
    if (r.from === selected) related.add(r.to);
    if (r.to === selected) related.add(r.from);
  }

  return (
    <div ref={boxRef} className="grid-bg relative overflow-hidden rounded-3xl border border-mist/10 bg-void/40" style={{ height }}>
      <svg className="pointer-events-none absolute inset-0" width={size.w} height={size.h} aria-hidden="true">
        <defs>
          <marker id="crow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </marker>
        </defs>
        {schema.relations.map((r) => {
          const a = rects[r.from];
          const b = rects[r.to];
          if (!a || !b) return null;
          const { p1, p2, horizontal } = anchor(a, b);
          const mid = horizontal ? { c1: { x: (p1.x + p2.x) / 2, y: p1.y }, c2: { x: (p1.x + p2.x) / 2, y: p2.y } } : { c1: { x: p1.x, y: (p1.y + p2.y) / 2 }, c2: { x: p2.x, y: (p1.y + p2.y) / 2 } };
          const active = r.from === selected || r.to === selected;
          return (
            <g key={`${r.from}-${r.to}`} style={{ color: active ? '#55E6F2' : 'rgb(166 178 204 / .3)' }}>
              <path
                d={`M${p1.x},${p1.y} C${mid.c1.x},${mid.c1.y} ${mid.c2.x},${mid.c2.y} ${p2.x},${p2.y}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={active ? 1.6 : 1}
                strokeDasharray={active ? '6 6' : undefined}
                markerEnd="url(#crow)"
                style={active ? { animation: 'dash 1s linear infinite' } : undefined}
              />
              {active && (
                <text x={(p1.x + p2.x) / 2} y={(p1.y + p2.y) / 2 - 6} textAnchor="middle" className="fill-ink font-mono text-[10px]">
                  {r.cardinality} · {r.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {schema.entities.map((e) => {
        const isSel = e.id === selected;
        const dim = !related.has(e.id);
        return (
          <button
            key={e.id}
            ref={(el) => {
              cardRefs.current.set(e.id, el);
            }}
            type="button"
            onClick={() => {
              sound.click();
              onSelect(e.id);
            }}
            aria-pressed={isSel}
            className={`absolute w-[21%] min-w-[9.5rem] rounded-xl border text-left backdrop-blur-md transition-all duration-300 ${isSel ? 'z-10 border-cyan/70 bg-deep/95 shadow-[0_0_40px_-8px_rgb(85_230_242/0.6)]' : 'border-mist/15 bg-deep/80 hover:border-cyan/40'} ${dim ? 'opacity-45' : 'opacity-100'}`}
            style={{ left: `${e.x}%`, top: `${(e.y / (maxY + 22)) * 100}%` }}
            data-cursor="Inspect"
          >
            <span className={`flex items-center gap-1.5 rounded-t-xl border-b border-mist/10 px-3 py-1.5 font-mono text-[11.5px] font-semibold ${e.store === 'MongoDB' ? 'text-[#4ADE80]' : 'text-ink'}`}>
              {e.store === 'MongoDB' ? <Database size={11} aria-hidden="true" /> : <KeyRound size={11} className="text-[#FBBF24]" aria-hidden="true" />}
              {e.name}
            </span>
            <span className="block px-3 py-1.5">
              {e.fields.slice(0, 3).map((f) => (
                <span key={f.name} className="flex gap-1.5 font-mono text-[10px] leading-5 text-mist">
                  <span className="w-6 shrink-0 text-[8.5px] text-dim">{f.key ?? ''}</span>
                  <span className="truncate">{f.name}</span>
                </span>
              ))}
              {e.fields.length > 3 && <span className="block font-mono text-[9.5px] text-dim">+{e.fields.length - 3} more</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function DatabaseExplorer() {
  const [index, setIndex] = useState(0);
  const schema = DB_SCHEMAS[index]!;
  const [selected, setSelected] = useState(schema.entities[0]!.id);
  const mobile = useIsMobile();
  const entity = schema.entities.find((e) => e.id === selected) ?? schema.entities[0]!;

  useEffect(() => {
    const preferred = schema.entities.find((e) => /order/i.test(e.id)) ?? schema.entities[0]!;
    setSelected(preferred.id);
  }, [schema]);

  return (
    <div>
      <ProjectSwitch options={DB_SCHEMAS.map((s) => ({ slug: s.projectSlug, label: s.title.split(' · ')[0]! }))} value={index} onChange={setIndex} label="Schema of" />
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="max-w-2xl text-sm text-mist">{schema.caption}</p>
        <p className="font-mono text-[10px] text-dim">source · {schema.source}</p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        {mobile ? (
          <ul className="flex flex-wrap gap-2" aria-label="Entities">
            {schema.entities.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setSelected(e.id)}
                  aria-pressed={e.id === selected}
                  className={`chip !py-1.5 !text-[12px] ${e.id === selected ? '!border-cyan/60 !text-ink' : ''}`}
                >
                  {e.name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Diagram schema={schema} selected={selected} onSelect={setSelected} />
        )}
        <AnimatePresence mode="wait">
          <EntityDetail schema={schema} entity={entity} />
        </AnimatePresence>
      </div>
    </div>
  );
}
