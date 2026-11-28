import { ChangeDetectionStrategy, Component, ElementRef, effect, signal, untracked, viewChildren } from '@angular/core';
import { sound } from '../../lib/audio';
import { ui, type LabTab } from '../../lib/store';
import { ChapterHeading } from '../shared/chapter-heading';
import { ICONS, Icon } from '../shared/icon';
import { ApiExplorer } from './api-explorer';
import { ArchitectureExplorer } from './architecture-explorer';
import { DatabaseExplorer } from './database-explorer';
import { TechConstellation } from './tech-constellation';

const TABS = [
  { id: 'architecture', label: 'Architecture', caption: 'Layers & a traced request', icon: ICONS.Boxes },
  { id: 'api', label: 'API Explorer', caption: 'Real endpoints & payloads', icon: ICONS.Route },
  { id: 'database', label: 'Database', caption: 'Entities & relationships', icon: ICONS.Database },
  { id: 'constellation', label: 'Constellation', caption: 'How my stack connects', icon: ICONS.Network },
] as const satisfies readonly { id: LabTab; label: string; caption: string; icon: unknown }[];

/** Chapter 04 · The Engineering Lab: four instruments built from real repositories. */
@Component({
  selector: 'app-lab',
  imports: [ChapterHeading, Icon, ApiExplorer, ArchitectureExplorer, DatabaseExplorer, TechConstellation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="lab" aria-labelledby="lab-title" class="relative py-24 md:py-32">
      <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-40 -z-10 h-[40rem] bg-[radial-gradient(ellipse_at_center,rgb(77_141_255/0.08),transparent_65%)]"></div>
      <div class="container-x">
        <app-chapter-heading
          headingId="lab-title"
          number="04"
          kicker="The Engineering Lab"
          lead="Instruments built from my actual repositories: the layers I design, the endpoints I ship, the schemas behind them, and how my stack fits together. Field names come from source code; sample values are marked as illustrative."
        >
          <ng-container title>Under the hood, <span class="text-gradient">where it counts.</span></ng-container>
        </app-chapter-heading>

        <div data-reveal role="tablist" aria-label="Lab instruments" class="mt-12 grid grid-cols-2 gap-2 md:grid-cols-4">
          @for (t of tabs; track t.id; let i = $index) {
            <button
              #tabBtn
              [id]="'lab-tab-' + t.id"
              type="button"
              role="tab"
              [attr.aria-selected]="tab() === t.id"
              [attr.aria-controls]="'lab-panel-' + t.id"
              [attr.tabindex]="tab() === t.id ? 0 : -1"
              (keydown)="onKey($event, i)"
              (click)="choose(t.id)"
              class="group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-300"
              [class]="tab() === t.id ? 'border-cyan/50 bg-deep/80 shadow-[0_20px_50px_-25px_rgb(85_230_242/0.7)]' : 'border-mist/10 bg-deep/40 hover:border-mist/25'"
              data-cursor
            >
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl transition" [class]="tab() === t.id ? 'bg-gradient-to-br from-cyan to-violet text-void' : 'bg-white/5 text-mist group-hover:text-ink'">
                <app-icon [icon]="t.icon" [size]="18" />
              </span>
              <span class="min-w-0">
                <span class="block text-sm font-semibold">{{ t.label }}</span>
                <span class="block truncate text-xs text-mist max-sm:hidden">{{ t.caption }}</span>
              </span>
              @if (tab() === t.id) {
                <span class="absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan to-transparent" aria-hidden="true"></span>
              }
            </button>
          }
        </div>

        <div class="mt-8">
          @for (t of tabs; track t.id) {
            <div [id]="'lab-panel-' + t.id" role="tabpanel" [attr.aria-labelledby]="'lab-tab-' + t.id" [hidden]="tab() !== t.id" tabindex="-1">
              @if (tab() === t.id) {
                <div class="anim-rise">
                  @switch (t.id) {
                    @case ('architecture') { <app-architecture-explorer /> }
                    @case ('api') { <app-api-explorer /> }
                    @case ('database') { <app-database-explorer /> }
                    @case ('constellation') { <app-tech-constellation /> }
                  }
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Lab {
  protected readonly tabs = TABS;
  protected readonly tab = signal<LabTab>('architecture');
  private readonly tabBtns = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  constructor() {
    effect(() => {
      const req = ui.labRequest();
      if (req) untracked(() => this.tab.set(req.tab));
    });
  }

  protected choose(id: LabTab) {
    sound.click();
    this.tab.set(id);
  }

  protected onKey(e: KeyboardEvent, i: number) {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + TABS.length) % TABS.length;
    this.tab.set(TABS[next]!.id);
    this.tabBtns()[next]?.nativeElement.focus();
  }
}
