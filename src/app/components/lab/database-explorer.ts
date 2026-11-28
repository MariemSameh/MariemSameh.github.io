import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, signal, untracked, viewChild, viewChildren } from '@angular/core';
import { DB_SCHEMAS } from '../../content/lab';
import type { DbEntity, DbRelation } from '../../content/types';
import { sound } from '../../lib/audio';
import { isMobile } from '../../lib/media';
import { ICONS, Icon } from '../shared/icon';
import { ProjectSwitch } from './project-switch';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Edge {
  key: string;
  d: string;
  active: boolean;
  label: string;
  lx: number;
  ly: number;
}

/** Connector endpoints on the nearest card edges. */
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

/** Interactive ERDs drawn from the real schemas (EF Core, SQLAlchemy, Wajbaah models). */
@Component({
  selector: 'app-database-explorer',
  imports: [Icon, ProjectSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div>
      <app-project-switch [options]="options" [value]="index()" (valueChange)="setSchema($event)" label="Schema of" />
      <div class="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <p class="max-w-2xl text-sm text-mist">{{ schema().caption }}</p>
        <p class="font-mono text-[10px] text-dim">source · {{ schema().source }}</p>
      </div>
      <div class="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        @if (mobile()) {
          <ul class="flex flex-wrap gap-2" aria-label="Entities">
            @for (e of schema().entities; track e.id) {
              <li>
                <button type="button" (click)="select(e.id)" [attr.aria-pressed]="e.id === selected()" class="chip !py-1.5 !text-[12px]" [class]="e.id === selected() ? '!border-cyan/60 !text-ink' : ''">{{ e.name }}</button>
              </li>
            }
          </ul>
        } @else {
          <div #box class="grid-bg relative overflow-hidden rounded-3xl border border-mist/10 bg-void/40" [style.height.px]="height()">
            <svg class="pointer-events-none absolute inset-0" [attr.width]="size().w" [attr.height]="size().h" aria-hidden="true">
              <defs>
                <marker id="crow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10" fill="none" stroke="currentColor" stroke-width="1.4" />
                </marker>
              </defs>
              @for (edge of edges(); track edge.key) {
                <g [style.color]="edge.active ? '#55E6F2' : 'rgb(166 178 204 / .3)'">
                  <path [attr.d]="edge.d" fill="none" stroke="currentColor" [attr.stroke-width]="edge.active ? 1.6 : 1" [attr.stroke-dasharray]="edge.active ? '6 6' : null" marker-end="url(#crow)" [style.animation]="edge.active ? 'dash 1s linear infinite' : null" />
                  @if (edge.active) {
                    <text [attr.x]="edge.lx" [attr.y]="edge.ly" text-anchor="middle" class="fill-ink font-mono text-[10px]">{{ edge.label }}</text>
                  }
                </g>
              }
            </svg>
            @for (e of schema().entities; track e.id) {
              <button
                #card
                type="button"
                [attr.data-entity]="e.id"
                (click)="select(e.id)"
                [attr.aria-pressed]="e.id === selected()"
                class="absolute w-[21%] min-w-[9.5rem] rounded-xl border text-left transition-all duration-300"
                [class]="(e.id === selected() ? 'z-10 border-cyan/70 bg-deep shadow-[0_0_40px_-8px_rgb(85_230_242/0.6)]' : 'border-mist/15 bg-deep/95 hover:border-cyan/40') + (related().has(e.id) ? ' opacity-100' : ' opacity-45')"
                [style.left]="e.x + '%'"
                [style.top]="(e.y / (maxY() + 22)) * 100 + '%'"
                data-cursor="Inspect"
              >
                <span class="flex items-center gap-1.5 rounded-t-xl border-b border-mist/10 px-3 py-1.5 font-mono text-[11.5px] font-semibold" [class]="e.store === 'MongoDB' ? 'text-[#4ADE80]' : 'text-ink'">
                  <app-icon [icon]="e.store === 'MongoDB' ? I.Database : I.KeyRound" [size]="11" [class]="e.store === 'MongoDB' ? '' : 'text-[#FBBF24]'" />
                  {{ e.name }}
                </span>
                <span class="block px-3 py-1.5">
                  @for (f of e.fields.slice(0, 3); track f.name) {
                    <span class="flex gap-1.5 font-mono text-[10px] leading-5 text-mist"><span class="w-6 shrink-0 text-[8.5px] text-dim">{{ f.key ?? '' }}</span><span class="truncate">{{ f.name }}</span></span>
                  }
                  @if (e.fields.length > 3) {
                    <span class="block font-mono text-[9.5px] text-dim">+{{ e.fields.length - 3 }} more</span>
                  }
                </span>
              </button>
            }
          </div>
        }

        @for (e of [entity()]; track e.id) {
          <aside class="anim-rise glass rounded-3xl p-5 sm:p-6" aria-live="polite">
            <p class="eyebrow flex items-center gap-2"><app-icon [icon]="I.Database" [size]="12" /> {{ e.store ?? e.group }}</p>
            <h4 class="mt-2 font-mono text-xl font-semibold">{{ e.name }}</h4>
            <ul class="mt-4 divide-y divide-mist/8 rounded-xl border border-mist/10 bg-void/40">
              @for (f of e.fields; track f.name) {
                <li class="flex flex-wrap items-baseline gap-2 px-3 py-2">
                  <span class="w-9 shrink-0 font-mono text-[9px] font-bold" [style.color]="keyColor(f.key)">{{ f.key ?? '' }}</span>
                  <span class="min-w-0 flex-1 font-mono text-[12px] text-ink">{{ f.name }}</span>
                  <span class="font-mono text-[11px] text-mist">{{ f.type }}</span>
                  @if (f.note) {
                    <span class="hidden w-full pl-11 text-[11px] text-dim sm:block">{{ f.note }}</span>
                  }
                </li>
              }
            </ul>
            @if (relsOf(e).length) {
              <h5 class="mt-5 mb-2 flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase"><app-icon [icon]="I.Link2" [size]="12" /> Relationships</h5>
              <ul class="space-y-1.5">
                @for (r of relsOf(e); track r.from + r.to) {
                  <li class="font-mono text-[12px]"><span class="text-ink">{{ r.from }}</span> <span class="text-cyan">{{ r.cardinality }}</span> <span class="text-ink">{{ r.to }}</span> <span class="text-dim">· {{ r.label }}</span></li>
                }
              </ul>
            }
          </aside>
        }
      </div>
    </div>
  `,
})
export class DatabaseExplorer {
  protected readonly I = ICONS;
  protected readonly mobile = isMobile();
  protected readonly options = DB_SCHEMAS.map((s) => ({ slug: s.projectSlug, label: s.title.split(' · ')[0]! }));
  protected readonly index = signal(0);
  protected readonly schema = computed(() => DB_SCHEMAS[this.index()]!);
  protected readonly selected = signal(DB_SCHEMAS[0]!.entities.find((e) => /order/i.test(e.id))?.id ?? DB_SCHEMAS[0]!.entities[0]!.id);
  protected readonly entity = computed(() => this.schema().entities.find((e) => e.id === this.selected()) ?? this.schema().entities[0]!);
  protected readonly maxY = computed(() => Math.max(...this.schema().entities.map((e) => e.y)));
  protected readonly height = computed(() => (this.maxY() > 60 ? 640 : 380));
  protected readonly related = computed(() => {
    const s = new Set<string>([this.selected()]);
    for (const r of this.schema().relations) {
      if (r.from === this.selected()) s.add(r.to);
      if (r.to === this.selected()) s.add(r.from);
    }
    return s;
  });
  protected readonly size = signal({ w: 0, h: 0 });
  private readonly rects = signal<Record<string, Rect>>({});
  protected readonly edges = computed<Edge[]>(() => {
    const rects = this.rects();
    const sel = this.selected();
    const out: Edge[] = [];
    for (const r of this.schema().relations) {
      const a = rects[r.from];
      const b = rects[r.to];
      if (!a || !b) continue;
      const { p1, p2, horizontal } = anchor(a, b);
      const c1 = horizontal ? { x: (p1.x + p2.x) / 2, y: p1.y } : { x: p1.x, y: (p1.y + p2.y) / 2 };
      const c2 = horizontal ? { x: (p1.x + p2.x) / 2, y: p2.y } : { x: p2.x, y: (p1.y + p2.y) / 2 };
      out.push({
        key: `${r.from}-${r.to}`,
        d: `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`,
        active: r.from === sel || r.to === sel,
        label: `${r.cardinality} · ${r.label}`,
        lx: (p1.x + p2.x) / 2,
        ly: (p1.y + p2.y) / 2 - 6,
      });
    }
    return out;
  });
  private readonly box = viewChild<ElementRef<HTMLDivElement>>('box');
  private readonly cards = viewChildren<ElementRef<HTMLButtonElement>>('card');

  constructor() {
    let ro: ResizeObserver | null = null;
    // Measure card positions whenever the diagram (re)renders or resizes.
    effect(() => {
      const box = this.box()?.nativeElement;
      this.cards();
      this.schema();
      ro?.disconnect();
      if (!box) return;
      const measure = () => {
        const b = box.getBoundingClientRect();
        const next: Record<string, Rect> = {};
        box.querySelectorAll<HTMLElement>('[data-entity]').forEach((el) => {
          const r = el.getBoundingClientRect();
          next[el.dataset['entity']!] = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
        });
        untracked(() => {
          this.rects.set(next);
          this.size.set({ w: b.width, h: b.height });
        });
      };
      ro = new ResizeObserver(measure);
      ro.observe(box);
      requestAnimationFrame(measure);
    });
    inject(DestroyRef).onDestroy(() => ro?.disconnect());
  }

  protected setSchema(i: number) {
    this.index.set(i);
    const s = this.schema();
    this.selected.set((s.entities.find((e) => /order/i.test(e.id)) ?? s.entities[0]!).id);
  }

  protected select(id: string) {
    sound.click();
    this.selected.set(id);
  }

  protected relsOf(e: DbEntity): readonly DbRelation[] {
    return this.schema().relations.filter((r) => r.from === e.id || r.to === e.id);
  }

  protected keyColor(k?: string) {
    if (!k) return null;
    return k.includes('PK') ? '#FBBF24' : k === 'FK' ? '#55E6F2' : '#9565FF';
  }
}
