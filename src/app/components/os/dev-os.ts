import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { sound } from '../../lib/audio';
import { isMobile, observeInView } from '../../lib/media';
import { ui, type OsAppId } from '../../lib/store';
import { ChapterHeading } from '../shared/chapter-heading';
import { ICONS, Icon } from '../shared/icon';
import { Mark } from '../shared/mark';
import { APPS, ContactApp, EducationApp, ExperienceApp, ProfileApp, ProjectsApp, ResumeApp, SkillsApp, appById } from './apps';
import { Terminal } from './terminal';

interface Win {
  id: OsAppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Opened by the boot sequence (don't steal keyboard focus). */
  quiet: boolean;
}

/**
 * Chapter 03 · The Developer OS. A small window manager: open / focus / minimize /
 * maximize / close, draggable title bars on desktop, full-height sheets on phones,
 * and a taskbar with a live clock.
 */
@Component({
  selector: 'app-dev-os',
  imports: [ChapterHeading, Icon, Mark, Terminal, ProfileApp, ProjectsApp, SkillsApp, ExperienceApp, EducationApp, ResumeApp, ContactApp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section #section id="os" aria-labelledby="os-title" class="relative py-24 md:py-32">
      <div class="container-x">
        <app-chapter-heading headingId="os-title" number="03" kicker="The Developer OS" lead="A working desktop: open applications, drag and stack windows, read my CV, or skip the mouse entirely and use the terminal.">
          <ng-container title>Boot into <span class="text-gradient">my workspace.</span></ng-container>
        </app-chapter-heading>

        <div data-reveal class="glow-border relative mt-12 overflow-hidden rounded-[1.75rem] bg-deep/40 shadow-[0_40px_70px_-40px_rgb(77_141_255/0.45)]">
          <div #desk class="grid-bg relative h-[min(82svh,46rem)] min-h-[34rem] overflow-hidden" role="application" aria-label="Developer OS desktop" aria-roledescription="desktop">
            <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgb(149_101_255/0.16),transparent_55%),radial-gradient(ellipse_at_20%_90%,rgb(85_230_242/0.10),transparent_50%)]"></div>
            <div aria-hidden="true" class="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.07]"><app-mark [size]="260" /></div>

            <ul class="relative z-[1] p-4 sm:p-6" [class]="mobile() ? 'grid grid-cols-4 gap-x-2 gap-y-5' : 'grid w-max grid-flow-col grid-rows-4 gap-x-3 gap-y-2'" aria-label="Applications">
              @for (app of apps; track app.id) {
                <li>
                  <button type="button" (click)="open(app.id)" (pointerenter)="hover()" class="group flex w-full flex-col items-center gap-2 rounded-2xl p-2 text-center transition hover:bg-white/5 sm:w-24" data-cursor="Open">
                    <span class="transition-transform duration-300 group-hover:-translate-y-1 group-active:scale-95">
                      <span class="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br shadow-[0_10px_30px_-10px_rgb(77_141_255/0.6)] ring-1 ring-white/15" [class]="app.gradient">
                        <span class="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/25 to-transparent opacity-60" aria-hidden="true"></span>
                        <app-icon [icon]="app.icon" [size]="22" [strokeWidth]="1.8" class="relative" [class]="app.id === 'resume' ? 'text-void' : 'text-white'" />
                      </span>
                    </span>
                    <span class="max-w-full truncate font-mono text-[10px] tracking-wide text-ink/90 sm:text-[10.5px]">{{ app.title }}</span>
                    @if (isOpen(app.id)) {
                      <span class="-mt-1 h-1 w-1 rounded-full bg-cyan" aria-label="(open)"></span>
                    }
                  </button>
                </li>
              }
            </ul>

            @for (w of wins(); track w.id) {
              <div
                role="dialog"
                [attr.aria-label]="appById(w.id).title"
                class="win absolute flex flex-col overflow-hidden border border-mist/15 bg-[#0c1324]/[0.97] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.85)]"
                [class]="(mobile() || w.maximized ? 'rounded-none sm:rounded-xl' : 'rounded-2xl') + (focused() === w.id ? ' ring-1 ring-cyan/35' : '') + (w.minimized ? ' is-minimized' : '')"
                [style.z-index]="w.z"
                [style.left.px]="mobile() || w.maximized ? 8 : w.x"
                [style.top.px]="mobile() || w.maximized ? 8 : w.y"
                [style.width]="mobile() || w.maximized ? 'calc(100% - 16px)' : w.w + 'px'"
                [style.height]="mobile() || w.maximized ? 'calc(100% - 68px)' : w.h + 'px'"
                [attr.aria-hidden]="w.minimized ? 'true' : null"
                [attr.inert]="w.minimized ? '' : null"
                [attr.data-win]="w.id"
                animate.enter="anim-window-in"
                animate.leave="anim-window-out"
                (pointerdown)="focused() !== w.id && focus(w.id)"
              >
                <div
                  class="flex h-11 shrink-0 items-center gap-3 border-b border-mist/10 px-3 select-none"
                  [class.cursor-grab]="!(mobile() || w.maximized)"
                  (pointerdown)="startDrag($event, w.id)"
                  (dblclick)="!mobile() && toggleMax(w.id)"
                >
                  <div class="flex items-center gap-1.5">
                    <button type="button" (click)="close(w.id)" [attr.aria-label]="'Close ' + appById(w.id).title" class="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#ff5f57] max-sm:h-6 max-sm:w-6">
                      <app-icon [icon]="I.X" [size]="9" [strokeWidth]="3" class="text-[#4a0002] opacity-0 group-hover:opacity-100 max-sm:opacity-100" />
                    </button>
                    <button type="button" (click)="minimize(w.id)" [attr.aria-label]="'Minimize ' + appById(w.id).title" class="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#febc2e] max-sm:hidden">
                      <app-icon [icon]="I.Minus" [size]="9" [strokeWidth]="3" class="text-[#5a3c00] opacity-0 group-hover:opacity-100" />
                    </button>
                    <button type="button" (click)="toggleMax(w.id)" [attr.aria-label]="(w.maximized ? 'Restore ' : 'Maximize ') + appById(w.id).title" class="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#28c840] max-sm:hidden">
                      <app-icon [icon]="w.maximized ? I.Minimize2 : I.Maximize2" [size]="8" [strokeWidth]="3" class="text-[#003d0c] opacity-0 group-hover:opacity-100" />
                    </button>
                  </div>
                  <div class="flex min-w-0 flex-1 items-center justify-center gap-2 pr-12">
                    <span class="relative grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gradient-to-br ring-1 ring-white/15" [class]="appById(w.id).gradient">
                      <app-icon [icon]="appById(w.id).icon" [size]="13" [strokeWidth]="1.8" [class]="w.id === 'resume' ? 'text-void' : 'text-white'" />
                    </span>
                    <span class="truncate font-mono text-[11px] tracking-[0.12em] text-ink/90">{{ appById(w.id).title }}</span>
                  </div>
                </div>
                <div class="thin-scrollbar min-h-0 flex-1" [class]="w.id === 'terminal' ? 'overflow-hidden' : 'overflow-y-auto p-5 sm:p-6'" data-lenis-prevent>
                  @switch (w.id) {
                    @case ('profile') { <app-profile-app /> }
                    @case ('projects') { <app-projects-app /> }
                    @case ('skills') { <app-skills-app /> }
                    @case ('experience') { <app-experience-app /> }
                    @case ('education') { <app-education-app /> }
                    @case ('resume') { <app-resume-app /> }
                    @case ('contact') { <app-contact-app /> }
                    @case ('terminal') { <app-terminal [autoFocus]="!w.quiet" (exit)="close('terminal')" /> }
                  }
                </div>
              </div>
            }

            <div class="absolute inset-x-2 bottom-2 z-[999] flex h-12 items-center gap-2 rounded-2xl border border-mist/10 bg-void/90 px-2.5">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/5" aria-hidden="true"><app-mark [size]="20" /></span>
              <ul class="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto" aria-label="Open windows">
                @if (wins().length === 0) {
                  <li class="pl-1 font-mono text-[10px] tracking-[0.16em] text-dim uppercase">No windows open · click an icon</li>
                }
                @for (w of wins(); track w.id) {
                  <li>
                    <button
                      type="button"
                      (click)="taskbar(w.id)"
                      [attr.aria-pressed]="focused() === w.id"
                      [attr.aria-label]="appById(w.id).title + (w.minimized ? ' (minimized)' : '')"
                      class="flex h-9 items-center gap-2 rounded-xl px-2 transition"
                      [class]="(focused() === w.id ? 'bg-white/10' : 'hover:bg-white/5') + (w.minimized ? ' opacity-60' : '')"
                    >
                      <span class="relative grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-gradient-to-br ring-1 ring-white/15" [class]="appById(w.id).gradient">
                        <app-icon [icon]="appById(w.id).icon" [size]="13" [strokeWidth]="1.8" [class]="w.id === 'resume' ? 'text-void' : 'text-white'" />
                      </span>
                      <span class="hidden font-mono text-[10px] lg:inline">{{ appById(w.id).title }}</span>
                      <span class="h-1 w-1 rounded-full" [class]="focused() === w.id ? 'bg-cyan' : 'bg-mist/50'" aria-hidden="true"></span>
                    </button>
                  </li>
                }
              </ul>
              <span class="hidden items-center gap-1.5 font-mono text-[10px] text-mist sm:flex"><span class="h-1.5 w-1.5 rounded-full bg-[#28c840] shadow-[0_0_8px_#28c840]" aria-hidden="true"></span> online</span>
              <time [attr.datetime]="now().toISOString()" class="font-mono text-[11px] text-mist tabular-nums">{{ clock() }}</time>
            </div>
          </div>
        </div>
        <p class="mt-4 text-center font-mono text-[11px] text-dim">Tip: press <kbd class="text-cyan">T</kbd> anywhere to open the terminal · drag title bars · double-click to maximize</p>
      </div>
    </section>
  `,
})
export class DevOS {
  protected readonly I = ICONS;
  protected readonly apps = APPS;
  protected readonly appById = appById;
  protected readonly mobile = isMobile();
  protected readonly wins = signal<Win[]>([]);
  protected readonly focused = computed(() => this.wins().filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null);
  protected readonly now = signal(new Date());
  protected readonly clock = computed(() => this.now().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly desk = viewChild.required<ElementRef<HTMLDivElement>>('desk');
  private z = 10;
  private booted = false;

  constructor() {
    const destroy = inject(DestroyRef);
    const timer = window.setInterval(() => this.now.set(new Date()), 15_000);
    destroy.onDestroy(() => window.clearInterval(timer));

    afterNextRender(() => {
      destroy.onDestroy(observeInView(this.section().nativeElement, '-20%', () => this.boot()));
      // Keep windows inside the desktop when it resizes.
      const ro = new ResizeObserver(() => {
        const r = this.desk().nativeElement.getBoundingClientRect();
        this.wins.update((ws) =>
          ws.map((w) => {
            const width = Math.min(w.w, r.width - 32);
            const height = Math.min(w.h, r.height - 70);
            return { ...w, w: width, h: height, x: Math.max(8, Math.min(w.x, r.width - width - 8)), y: Math.max(8, Math.min(w.y, r.height - height - 60)) };
          }),
        );
      });
      ro.observe(this.desk().nativeElement);
      destroy.onDestroy(() => ro.disconnect());
    });

    // Requests from the universe, terminal, nav and shortcuts: boot first, requested window on top.
    effect(() => {
      const req = ui.osRequest();
      if (!req) return;
      untracked(() => {
        this.boot();
        this.open(req.app);
        window.setTimeout(() => {
          this.desk().nativeElement.querySelector<HTMLElement>(`[data-win="${req.app}"] input`)?.focus({ preventScroll: true });
        }, 450);
      });
    });

    // Escape closes the focused window (when focus is inside the desktop).
    const onKey = (e: KeyboardEvent) => {
      const f = this.focused();
      if (e.key !== 'Escape' || !f) return;
      const active = document.activeElement;
      if (active && this.desk().nativeElement.contains(active)) this.close(f);
    };
    window.addEventListener('keydown', onKey);
    destroy.onDestroy(() => window.removeEventListener('keydown', onKey));
  }

  /** The desktop session starts with the profile (and the terminal on large screens). */
  private boot() {
    if (this.booted) return;
    this.booted = true;
    if (window.innerWidth < 768) return;
    this.open('profile', true);
    if (window.innerWidth >= 1200) this.open('terminal', true);
  }

  protected isOpen(id: OsAppId) {
    return this.wins().some((w) => w.id === id);
  }

  protected hover() {
    sound.hover();
  }

  protected open(id: OsAppId, quiet = false) {
    if (!quiet) sound.open();
    this.wins.update((ws) => {
      const z = ++this.z;
      const existing = ws.find((w) => w.id === id);
      if (existing) return ws.map((w) => (w.id === id ? { ...w, minimized: false, z } : w));
      const app = appById(id);
      const desk = this.desk().nativeElement.getBoundingClientRect();
      const dw = desk.width || 1000;
      const dh = desk.height || 640;
      const w = Math.min(app.width, dw - 32);
      const h = Math.min(app.height, dh - 70);
      const n = ws.length;
      const left = dw >= 900 ? 250 : 16;
      const x = Math.max(16, Math.min(dw - w - 16, left + n * 30 + (id === 'terminal' ? Math.max(0, dw - left - w - 40) : 0)));
      const y = Math.max(16, Math.min(dh - h - 60, 24 + n * 28));
      return [...ws, { id, x, y, w, h, z, minimized: false, maximized: false, quiet }];
    });
  }

  protected close(id: OsAppId) {
    sound.close();
    this.wins.update((ws) => ws.filter((w) => w.id !== id));
  }

  protected focus(id: OsAppId) {
    this.wins.update((ws) => ws.map((w) => (w.id === id ? { ...w, z: ++this.z, minimized: false } : w)));
  }

  protected minimize(id: OsAppId) {
    sound.close();
    this.wins.update((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
  }

  protected toggleMax(id: OsAppId) {
    sound.click();
    this.wins.update((ws) => ws.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, z: ++this.z } : w)));
  }

  protected taskbar(id: OsAppId) {
    if (this.focused() === id) this.minimize(id);
    else {
      sound.click();
      this.focus(id);
    }
  }

  protected startDrag(e: PointerEvent, id: OsAppId) {
    if (this.mobile() || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const win = this.wins().find((w) => w.id === id);
    if (!win || win.maximized) return;
    this.focus(id);
    const desk = this.desk().nativeElement.getBoundingClientRect();
    const el = this.desk().nativeElement.querySelector<HTMLElement>(`[data-win="${id}"]`);
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startY = e.clientY;
    let nx = win.x;
    let ny = win.y;
    const move = (ev: PointerEvent) => {
      nx = Math.max(-win.w + 120, Math.min(desk.width - 120, win.x + ev.clientX - startX));
      ny = Math.max(0, Math.min(desk.height - 100, win.y + ev.clientY - startY));
      if (el) el.style.translate = `${nx - win.x}px ${ny - win.y}px`;
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      if (el) el.style.translate = '';
      this.wins.update((ws) => ws.map((w) => (w.id === id ? { ...w, x: nx, y: ny } : w)));
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }
}
