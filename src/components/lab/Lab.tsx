import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Boxes, Database, Network, Route } from 'lucide-react';
import { sound } from '../../lib/audio';
import { useUi, type LabTab } from '../../lib/store';
import { ChapterHeading } from '../chrome/ChapterHeading';
import { ApiExplorer } from './ApiExplorer';
import { ArchitectureExplorer } from './ArchitectureExplorer';
import { DatabaseExplorer } from './DatabaseExplorer';
import { TechConstellation } from './TechConstellation';

const TABS: { id: LabTab; label: string; caption: string; icon: typeof Boxes }[] = [
  { id: 'architecture', label: 'Architecture', caption: 'Layers & a traced request', icon: Boxes },
  { id: 'api', label: 'API Explorer', caption: 'Real endpoints & payloads', icon: Route },
  { id: 'database', label: 'Database', caption: 'Entities & relationships', icon: Database },
  { id: 'constellation', label: 'Constellation', caption: 'How my stack connects', icon: Network },
];

/** Chapter 04 · The Engineering Lab: four instruments built from real repositories. */
export function Lab() {
  const [tab, setTab] = useState<LabTab>('architecture');
  const request = useUi((s) => s.labRequest);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (request) setTab(request.tab);
  }, [request]);

  const onKey = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + TABS.length) % TABS.length;
    setTab(TABS[next]!.id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id="lab" aria-labelledby="lab-title" className="relative py-24 md:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-40 -z-10 h-[40rem] bg-[radial-gradient(ellipse_at_center,rgb(77_141_255/0.08),transparent_65%)]" />
      <div className="container-x">
        <ChapterHeading
          id="lab-title"
          number="04"
          kicker="The Engineering Lab"
          title={
            <>
              Under the hood, <span className="text-gradient">where it counts.</span>
            </>
          }
          lead="Instruments built from my actual repositories: the layers I design, the endpoints I ship, the schemas behind them, and how my stack fits together. Field names come from source code; sample values are marked as illustrative."
        />

        <div data-reveal role="tablist" aria-label="Lab instruments" className="mt-12 grid grid-cols-2 gap-2 md:grid-cols-4">
          {TABS.map((t, i) => {
            const active = tab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`lab-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`lab-panel-${t.id}`}
                tabIndex={active ? 0 : -1}
                onKeyDown={(e) => onKey(e, i)}
                onClick={() => {
                  sound.click();
                  setTab(t.id);
                }}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-300 ${active ? 'border-cyan/50 bg-deep/80 shadow-[0_20px_50px_-25px_rgb(85_230_242/0.7)]' : 'border-mist/10 bg-deep/40 hover:border-mist/25'}`}
                data-cursor
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${active ? 'bg-gradient-to-br from-cyan to-violet text-void' : 'bg-white/5 text-mist group-hover:text-ink'}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{t.label}</span>
                  <span className="block truncate text-xs text-mist max-sm:hidden">{t.caption}</span>
                </span>
                {active && <span className="absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div className="mt-8">
          {TABS.map((t) => (
            <div key={t.id} id={`lab-panel-${t.id}`} role="tabpanel" aria-labelledby={`lab-tab-${t.id}`} hidden={tab !== t.id} tabIndex={-1}>
              {tab === t.id && (
                <div className="animate-[fadeUp_.5s_cubic-bezier(.16,1,.3,1)]">
                  {t.id === 'architecture' && <ArchitectureExplorer />}
                  {t.id === 'api' && <ApiExplorer />}
                  {t.id === 'database' && <DatabaseExplorer />}
                  {t.id === 'constellation' && <TechConstellation />}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
