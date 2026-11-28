import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TECH_LINKS, TECH_NODES, TECH_USED_IN } from '../../content/lab';
import type { TechNode } from '../../content/types';
import { sound } from '../../lib/audio';
import { reducedMotion } from '../../lib/media';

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

const POS = layout();
const groupOf = (n: TechNode) => GROUPS.find((g) => g.id === n.group)!;

/** My actual stack as a network: technologies used together are connected. */
@Component({
  selector: 'app-tech-constellation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div class="relative overflow-hidden rounded-3xl border border-mist/10 bg-void/40">
        <div class="thin-scrollbar overflow-x-auto" data-lenis-prevent>
          <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="block h-auto w-full min-w-[640px]" role="group" aria-label="Technology constellation">
            @for (g of groupLabels; track g.id) {
              <text [attr.x]="g.x" [attr.y]="g.y" text-anchor="middle" class="font-mono text-[11px] tracking-[0.2em] uppercase" [attr.fill]="g.color" opacity="0.55">{{ g.label }}</text>
            }
            @for (l of links; track l.key) {
              <line
                [attr.x1]="l.x1"
                [attr.y1]="l.y1"
                [attr.x2]="l.x2"
                [attr.y2]="l.y2"
                [attr.stroke]="lit(l.a, l.b) ? '#55E6F2' : 'rgb(166 178 204 / .14)'"
                [attr.stroke-width]="lit(l.a, l.b) ? 1.6 : 1"
                [attr.stroke-dasharray]="lit(l.a, l.b) ? '5 5' : null"
                [style.animation]="lit(l.a, l.b) && !reduced() ? 'dash 1.2s linear infinite' : null"
              />
            }
            @for (n of nodes; track n.id) {
              <g
                [attr.transform]="'translate(' + pos[n.id]!.x + ' ' + pos[n.id]!.y + ')'"
                role="button"
                tabindex="0"
                [attr.aria-pressed]="n.id === selected()"
                [attr.aria-label]="n.label + ': ' + n.role"
                (click)="pick(n.id)"
                (keydown.enter)="$event.preventDefault(); pick(n.id)"
                (keydown.space)="$event.preventDefault(); pick(n.id)"
                (pointerenter)="enter(n.id)"
                (pointerleave)="hover.set(null)"
                (focus)="hover.set(n.id)"
                (blur)="hover.set(null)"
                class="cursor-pointer outline-none [&:focus-visible_circle.ring]:stroke-cyan"
                [attr.opacity]="isLit(n.id) ? 1 : 0.42"
                style="transition: opacity 0.3s"
                data-cursor="Inspect"
              >
                <circle [attr.r]="r(n.id) * 3.2" [attr.fill]="color(n)" [attr.opacity]="isLit(n.id) ? 0.16 : 0.06" />
                <circle class="ring" [attr.r]="r(n.id) + 4" fill="none" [attr.stroke]="n.id === selected() ? color(n) : 'transparent'" stroke-width="1.2" />
                <circle [attr.r]="r(n.id)" [attr.fill]="color(n)" [style.filter]="'drop-shadow(0 0 ' + (isLit(n.id) ? 10 : 4) + 'px ' + color(n) + ')'" />
                <text [attr.y]="r(n.id) + 17" text-anchor="middle" class="font-sans text-[13px] font-semibold" [attr.fill]="isLit(n.id) ? '#F4F6FF' : '#A6B2CC'">{{ n.label }}</text>
              </g>
            }
          </svg>
        </div>
        <p class="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-dim">Click a star · lines connect technologies used together</p>
      </div>

      @for (n of [node()]; track n.id) {
        <aside class="anim-rise glass self-start rounded-3xl p-6" aria-live="polite">
          <p class="font-mono text-[10px] tracking-[0.22em] uppercase" [style.color]="group().color">{{ group().label }}</p>
          <h4 class="mt-2 font-display text-2xl font-semibold">{{ n.label }}</h4>
          <p class="mt-3 text-sm leading-relaxed text-mist">{{ n.role }}</p>
          <h5 class="mt-5 mb-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Used in</h5>
          <ul class="flex flex-wrap gap-1.5">
            @for (p of usedIn(n.id); track p) {
              <li class="chip !text-[11px] !text-ink/90">{{ p }}</li>
            }
          </ul>
          <h5 class="mt-5 mb-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Connected to</h5>
          <ul class="flex flex-wrap gap-1.5">
            @for (o of connected(); track o.id) {
              <li><button type="button" (click)="pick(o.id)" class="chip !text-[11px] hover:!border-cyan/50 hover:text-ink">{{ o.label }}</button></li>
            }
          </ul>
        </aside>
      }
    </div>
  `,
})
export class TechConstellation {
  protected readonly W = W;
  protected readonly H = H;
  protected readonly pos = POS;
  protected readonly nodes = TECH_NODES;
  protected readonly reduced = reducedMotion();
  protected readonly links = TECH_LINKS.map(([a, b]) => ({ key: `${a}-${b}`, a, b, x1: POS[a]!.x, y1: POS[a]!.y, x2: POS[b]!.x, y2: POS[b]!.y }));
  protected readonly groupLabels = GROUPS.map((g) => {
    const ys = TECH_NODES.filter((n) => n.group === g.id).map((n) => POS[n.id]!.y);
    return { id: g.id, label: g.label, color: g.color, x: (g.cx / 100) * W, y: Math.min(...ys) - 22 };
  });
  protected readonly selected = signal('aspnet');
  protected readonly hover = signal<string | null>(null);
  private readonly focusId = computed(() => this.hover() ?? this.selected());
  private readonly neighbors = computed(() => {
    const f = this.focusId();
    const s = new Set<string>();
    for (const [a, b] of TECH_LINKS) {
      if (a === f) s.add(b);
      if (b === f) s.add(a);
    }
    return s;
  });
  protected readonly node = computed(() => TECH_NODES.find((n) => n.id === this.selected())!);
  protected readonly group = computed(() => groupOf(this.node()));
  protected readonly connected = computed(() => {
    const id = this.selected();
    return TECH_LINKS.filter(([a, b]) => a === id || b === id).map(([a, b]) => TECH_NODES.find((n) => n.id === (a === id ? b : a))!);
  });

  protected isLit(id: string) {
    return id === this.focusId() || this.neighbors().has(id);
  }
  protected lit(a: string, b: string) {
    const f = this.focusId();
    return a === f || b === f;
  }
  protected r(id: string) {
    return id === this.selected() ? 9 : 6;
  }
  protected color(n: TechNode) {
    return groupOf(n).color;
  }
  protected usedIn(id: string) {
    return TECH_USED_IN[id] ?? [];
  }
  protected enter(id: string) {
    this.hover.set(id);
    sound.hover();
  }
  protected pick(id: string) {
    sound.click();
    this.selected.set(id);
  }
}
