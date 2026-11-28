import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ARCHITECTURES } from '../../content/lab';
import { sound } from '../../lib/audio';
import { reducedMotion } from '../../lib/media';
import { ICONS, Icon } from '../shared/icon';
import { ProjectSwitch } from './project-switch';

const LAYER_TINTS = ['#55E6F2', '#4D8DFF', '#6F7BFF', '#9565FF', '#B48CFF', '#C9B6FF'];

/** Clean Architecture layers of a real project, with a request traced through them step by step. */
@Component({
  selector: 'app-architecture-explorer',
  imports: [Icon, ProjectSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
      <div>
        <app-project-switch [options]="options" [value]="archIndex()" (valueChange)="setArch($event)" label="Architecture of" />
        <p class="mt-4 text-sm text-mist">{{ arch().caption }}</p>

        <div class="relative mt-6 [perspective:1400px]">
          <ol class="relative space-y-2.5 [transform:rotateX(14deg)] [transform-style:preserve-3d]" aria-label="Layers, top to bottom">
            @for (l of arch().layers; track l.id; let i = $index) {
              <li class="transition-transform duration-500 ease-out-expo" [style.transform]="'translateZ(' + (l.id === selected() ? 24 : 0) + 'px)'">
                <button
                  type="button"
                  (click)="select(l.id)"
                  [attr.aria-pressed]="l.id === selected()"
                  class="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border px-4 py-3.5 text-left transition-all duration-300"
                  [style.border-color]="l.id === selected() ? tint(i) + '99' : 'rgb(166 178 204 / .12)'"
                  [style.background]="l.id === selected() ? 'linear-gradient(100deg, ' + tint(i) + '26, rgb(16 24 43 / .7))' : 'rgb(16 24 43 / .55)'"
                  [style.box-shadow]="l.id === selected() ? '0 18px 50px -20px ' + tint(i) : null"
                  data-cursor="Inspect"
                >
                  <span class="font-mono text-[10px] text-mist">L{{ i + 1 }}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block font-display text-sm font-semibold sm:text-base">{{ l.name }}</span>
                    <span class="block font-mono text-[11px]" [style.color]="tint(i)">{{ l.tech }}</span>
                  </span>
                  <span class="hidden max-w-[45%] truncate text-xs text-mist sm:block">{{ l.components.slice(0, 2).join(' · ') }}</span>
                  @if (traceLayer() === l.id && !reduced()) {
                    <span class="absolute top-1/2 right-4 h-3 w-3 -translate-y-1/2 rounded-full" [style.background]="tint(i)" [style.box-shadow]="'0 0 18px 4px ' + tint(i)" aria-hidden="true"></span>
                  }
                </button>
              </li>
            }
          </ol>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" (click)="runTrace()" class="btn btn-primary !min-h-10 !text-xs" data-cursor="Trace"><app-icon [icon]="I.Play" [size]="14" /> {{ arch().trace.title }}</button>
          @if (step() >= 0) {
            <button type="button" (click)="reset()" class="btn !min-h-10 !text-xs"><app-icon [icon]="I.RotateCcw" [size]="14" /> Reset</button>
          }
        </div>
        <div aria-live="polite" class="mt-4 min-h-[3.5rem]">
          @if (step() >= 0) {
            <p class="rounded-xl border border-cyan/20 bg-cyan/5 p-3 font-mono text-xs leading-relaxed text-ink/90">
              <span class="text-cyan">step {{ step() + 1 }}/{{ arch().trace.steps.length }} · </span>{{ arch().trace.steps[step()]?.text }}
            </p>
          }
        </div>
      </div>

      @for (key of [arch().projectSlug + layer().id]; track key) {
        <article class="anim-slide-in glass holo-scan relative self-start overflow-hidden rounded-3xl p-6 sm:p-7" aria-live="polite">
          <p class="eyebrow">Layer · {{ layer().tech }}</p>
          <h4 class="mt-2 font-display text-2xl font-semibold">{{ layer().name }}</h4>
          <p class="mt-4 leading-relaxed text-mist">{{ layer().responsibility }}</p>
          <h5 class="mt-6 mb-2.5 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Components</h5>
          <ul class="flex flex-wrap gap-2">
            @for (c of layer().components; track c) {
              <li class="chip !text-[11px] !text-ink/90">{{ c }}</li>
            }
          </ul>
          <h5 class="mt-6 mb-2.5 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Rules it enforces</h5>
          <ul class="space-y-2">
            @for (r of layer().rules; track r) {
              <li class="flex gap-2.5 text-sm"><span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden="true"></span>{{ r }}</li>
            }
          </ul>
        </article>
      }
    </div>
  `,
})
export class ArchitectureExplorer {
  protected readonly I = ICONS;
  protected readonly reduced = reducedMotion();
  protected readonly options = ARCHITECTURES.map((a) => ({ slug: a.projectSlug, label: a.title.split(' · ')[0]! }));
  protected readonly archIndex = signal(0);
  protected readonly arch = computed(() => ARCHITECTURES[this.archIndex()]!);
  protected readonly selected = signal(ARCHITECTURES[0]!.layers[0]!.id);
  protected readonly step = signal(-1);
  protected readonly layer = computed(() => this.arch().layers.find((l) => l.id === this.selected()) ?? this.arch().layers[0]!);
  protected readonly traceLayer = computed(() => (this.step() >= 0 ? this.arch().trace.steps[this.step()]?.layer : null));
  private timer: number | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  protected tint(i: number) {
    return LAYER_TINTS[i % LAYER_TINTS.length]!;
  }

  protected setArch(i: number) {
    this.stopTimer();
    this.archIndex.set(i);
    this.selected.set(this.arch().layers[0]!.id);
    this.step.set(-1);
  }

  protected select(id: string) {
    sound.click();
    this.selected.set(id);
  }

  protected reset() {
    this.stopTimer();
    this.step.set(-1);
  }

  protected runTrace() {
    this.stopTimer();
    sound.whoosh();
    const steps = this.arch().trace.steps;
    let i = 0;
    this.step.set(0);
    this.selected.set(steps[0]!.layer);
    this.timer = window.setInterval(
      () => {
        i += 1;
        if (i >= steps.length) {
          this.stopTimer();
          return;
        }
        sound.hover();
        this.step.set(i);
        this.selected.set(steps[i]!.layer);
      },
      this.reduced() ? 1600 : 1300,
    );
  }

  private stopTimer() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }
}
