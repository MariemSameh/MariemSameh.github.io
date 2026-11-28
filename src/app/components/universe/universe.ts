import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, signal, viewChild, viewChildren } from '@angular/core';
import { CELESTIAL_BODIES } from '../../content/profile';
import type { CelestialBody } from '../../content/types';
import { sound } from '../../lib/audio';
import { observeInView } from '../../lib/media';
import { navigate } from '../../lib/navigate';
import { hasWebGL } from '../../lib/webgl';
import { ChapterHeading } from '../shared/chapter-heading';
import { ICONS, Icon } from '../shared/icon';
import type { UniverseScene } from './universe-scene';

/**
 * Chapter 02 · The Universe. A 3D system whose bodies are the site's destinations.
 * The list below the scene is the accessible / mobile navigation and stays in sync with
 * the hovered planet. three.js is loaded lazily; a CSS orbit replaces it without WebGL.
 */
@Component({
  selector: 'app-universe',
  imports: [ChapterHeading, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section #section id="universe" aria-labelledby="universe-title" class="relative py-24 md:py-32">
      <div class="container-x">
        <app-chapter-heading headingId="universe-title" number="02" kicker="The Universe" lead="Six bodies orbit one core. Hover to inspect a world, click to travel to it. Prefer a list? Every destination is also below.">
          <ng-container title>Every world here <span class="text-gradient">is a door.</span></ng-container>
        </app-chapter-heading>
      </div>

      <div #stage class="relative mx-auto mt-6 h-[min(78vh,46rem)] w-full max-w-[110rem] md:mt-10">
        @if (webgl) {
          @if (mounted()) {
            <canvas #canvas aria-hidden="true" class="absolute inset-0 h-full w-full"></canvas>
            <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              @for (b of bodies; track b.id) {
                <div #label class="group/label absolute top-0 left-0 opacity-0 transition-opacity duration-300 will-change-transform">
                  <div class="glass flex items-center gap-2 rounded-full px-3 py-1.5 whitespace-nowrap transition-all duration-300 group-data-[active=true]/label:border-cyan/50 group-data-[active=true]/label:shadow-[0_0_30px_-5px_rgb(85_230_242/0.6)]">
                    <span class="h-1.5 w-1.5 rounded-full" [style.background]="b.color" [style.box-shadow]="'0 0 8px ' + b.color"></span>
                    <span class="font-mono text-[10px] tracking-[0.18em] uppercase">{{ b.label }}</span>
                  </div>
                  <p class="mt-1.5 hidden text-center text-xs text-mist group-data-[active=true]/label:block">{{ b.caption }}</p>
                </div>
              }
            </div>
            @if (!ready()) {
              <div class="absolute inset-0 grid place-items-center font-mono text-xs text-mist">Rendering the universe…</div>
            }
          }
        } @else {
          <div class="absolute inset-0 grid place-items-center" aria-hidden="true">
            <div class="relative aspect-square w-[min(80vw,34rem)]">
              <div class="absolute inset-[38%] rounded-full bg-[radial-gradient(circle,#55E6F2,#4D8DFF_45%,#9565FF_80%)] shadow-[0_0_80px_20px_rgb(77_141_255/0.45)]"></div>
              @for (b of bodies; track b.id; let i = $index) {
                <div class="absolute rounded-full border border-electric/15" [style.inset]="30 - i * 5.5 + '%'" [style.animation]="'spin-slow ' + (40 + i * 12) + 's linear ' + -((40 + i * 12) * i) / 6 + 's infinite'">
                  <button type="button" tabindex="-1" (click)="select(b)" class="absolute top-1/2 -left-3 h-6 w-6 rounded-full" [style.background]="b.color" [style.box-shadow]="'0 0 24px ' + b.color"></button>
                </div>
              }
            </div>
          </div>
        }
        <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-void to-transparent"></div>
      </div>

      <nav aria-label="Universe destinations" class="container-x relative -mt-10 md:-mt-16">
        <ul class="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          @for (b of bodies; track b.id; let i = $index) {
            <li>
              <button
                type="button"
                (click)="select(b)"
                (pointerenter)="hoverFromList(i)"
                (pointerleave)="hoverFromList(null)"
                (focus)="hoverFromList(i)"
                (blur)="hoverFromList(null)"
                class="glass group flex h-full w-full items-start gap-3 rounded-2xl p-3.5 text-left transition-all duration-300 hover:-translate-y-0.5"
                [class]="hovered() === i ? '!border-cyan/45' : ''"
                data-cursor="Visit"
              >
                <span class="mt-1 h-3 w-3 shrink-0 rounded-full" [style.background]="b.color" [style.box-shadow]="'0 0 14px ' + b.color" aria-hidden="true"></span>
                <span class="min-w-0 flex-1">
                  <span class="flex items-center justify-between gap-2 text-sm font-semibold">
                    {{ b.label }}
                    <app-icon [icon]="I.ArrowUpRight" [size]="14" class="text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
                  </span>
                  <span class="mt-0.5 block text-xs leading-snug text-mist">{{ b.caption }}</span>
                </span>
              </button>
            </li>
          }
        </ul>
      </nav>
    </section>
  `,
})
export class Universe {
  readonly reduced = input(false);
  protected readonly I = ICONS;
  protected readonly bodies = CELESTIAL_BODIES;
  protected readonly webgl = hasWebGL();
  protected readonly mounted = signal(false);
  protected readonly ready = signal(false);
  protected readonly hovered = signal<number | null>(null);
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly stage = viewChild.required<ElementRef<HTMLDivElement>>('stage');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly labels = viewChildren<ElementRef<HTMLElement>>('label');
  private scene: UniverseScene | null = null;
  private visible = false;
  private progress = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    const cleanups: (() => void)[] = [];

    afterNextRender(() => {
      const section = this.section().nativeElement;
      // Mount when the section approaches, or during idle time shortly after load on large
      // screens, so creating the WebGL context never lands mid-scroll.
      cleanups.push(observeInView(section, '900px', () => this.mounted.set(true)));
      if (window.innerWidth >= 1024) {
        const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
        const t = window.setTimeout(() => (ric ? ric(() => this.mounted.set(true), { timeout: 2000 }) : this.mounted.set(true)), 1200);
        cleanups.push(() => window.clearTimeout(t));
      }
      cleanups.push(
        observeInView(
          this.stage().nativeElement,
          '100px',
          (v) => {
            this.visible = v;
            this.scene?.setActive(v && !this.reduced());
          },
          false,
        ),
      );
      let raf = 0;
      const update = () => {
        const r = section.getBoundingClientRect();
        this.progress = Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight)));
        raf = 0;
      };
      const onScroll = () => {
        if (!raf) raf = requestAnimationFrame(update);
      };
      update();
      addEventListener('scroll', onScroll, { passive: true });
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        removeEventListener('scroll', onScroll);
      });
    });

    // Create the scene once the canvas exists.
    effect(() => {
      const canvas = this.canvas();
      const labels = this.labels();
      if (!canvas || this.scene || labels.length !== this.bodies.length) return;
      void import('./universe-scene').then(({ UniverseScene }) => {
        if (this.scene) return;
        this.scene = new UniverseScene(
          canvas.nativeElement,
          labels.map((l) => l.nativeElement),
          { onHover: (i) => this.hovered.set(i), onSelect: (b) => this.select(b) },
          { reduced: this.reduced(), progress: () => this.progress, level: () => sound.level() },
        );
        this.ready.set(true);
        this.scene.setActive(this.visible && !this.reduced());
      });
    });

    destroy.onDestroy(() => {
      cleanups.forEach((c) => c());
      this.scene?.dispose();
    });
  }

  protected hoverFromList(i: number | null) {
    this.hovered.set(i);
    this.scene?.setHovered(i);
  }

  protected select(b: CelestialBody) {
    sound.whoosh();
    navigate(b.target);
  }
}
