import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROJECTS } from '../../content/projects';
import { ICONS } from '../../core/icons/icons';
import { MagneticDirective } from '../../core/motion/magnetic.directive';
import { MotionService } from '../../core/motion/motion.service';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { TiltDirective } from '../../core/motion/tilt.directive';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { ProfessionalWork } from './professional';
import { EnergyVisual } from './visuals/energy-visual';
import { QuranVisual } from './visuals/quran-visual';
import { WajbahVisual } from './visuals/wajbah-visual';

const STACK_QUERY = '(min-width: 1024px) and (min-height: 760px)';

@Component({
  selector: 'app-work',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    LucideDynamicIcon,
    RevealDirective,
    MagneticDirective,
    TiltDirective,
    SocialIcon,
    EnergyVisual,
    QuranVisual,
    WajbahVisual,
    ProfessionalWork,
  ],
  host: { class: 'block' },
  template: `
    <section id="work" aria-labelledby="work-title" class="relative pt-28 md:pt-40">
      <header class="container-x mb-16 grid gap-8 md:mb-24 lg:grid-cols-12 lg:items-end">
        <h2 id="work-title" class="display text-[clamp(3.6rem,13vw,12rem)] text-snow lg:col-span-8">
          <span appReveal="lines" class="block">Selected</span>
          <span appReveal="lines" [revealDelay]="0.08" class="block pl-[0.6em]"
            ><em class="display-i text-ember">work</em> <sup class="align-super font-mono text-[0.12em] tracking-normal text-fog not-italic">(0{{ projects.length }})</sup></span
          >
        </h2>
        <p appReveal class="max-w-md text-[1.05rem] leading-relaxed text-mist lg:col-span-4 lg:justify-self-end">
          Three projects, three layers of the stack: a commerce system I built from the database up, an AI tool for Arabic text, and the
          backend of my graduation project. Each one has its own case study.
        </p>
      </header>

      <div class="relative">
        @for (p of projects; track p.slug; let i = $index) {
          <article
            #scene
            class="scene relative overflow-hidden rounded-t-[2rem] md:rounded-t-[2.5rem]"
            [style.--bg]="p.theme.bg"
            [style.--ink]="p.theme.ink"
            [style.--muted]="p.theme.muted"
            [style.--accent]="p.theme.accent"
            [style.--accent-rgb]="p.theme.accentRgb"
            [style.z-index]="i + 1"
            [attr.aria-labelledby]="'p-' + p.slug"
          >
            <div class="scene-inner h-full bg-[var(--bg)] text-[var(--ink)]">
              <div class="container-x grid h-full items-center gap-12 py-20 lg:grid-cols-12 lg:gap-10 lg:py-16">
                <!-- Story -->
                <div class="flex flex-col lg:col-span-5">
                  <div class="flex items-center justify-between font-mono text-[0.7rem] tracking-[0.16em] uppercase">
                    <span class="text-[var(--muted)]">{{ p.index }} / 0{{ projects.length }}</span>
                    <span class="chip text-[var(--ink)]">{{ p.category }}</span>
                  </div>
                  <p class="eyebrow mt-8 text-[var(--accent)]">{{ p.kicker }}</p>
                  <h3 [id]="'p-' + p.slug" class="display mt-3 text-[clamp(3rem,6.4vw,6.4rem)]">
                    <a [routerLink]="['/projects', p.slug]" class="transition-[font-variation-settings] duration-700 hover:[font-variation-settings:'SOFT'_100,'WONK'_1]">{{
                      p.name
                    }}</a>
                  </h3>
                  <p class="mt-5 max-w-lg font-display text-[clamp(1.15rem,1.6vw,1.45rem)] leading-snug tracking-[-0.01em] text-[var(--ink)]/90">
                    {{ p.tagline }}
                  </p>

                  <dl class="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-current/15 pt-6">
                    @for (f of p.facts; track f.label) {
                      <div>
                        <dt class="sr-only">{{ f.label }}</dt>
                        <dd>
                          <span class="display block text-[clamp(1.8rem,2.6vw,2.5rem)] text-[var(--accent)]">{{ f.value }}</span>
                          <span class="mt-1 block text-[0.8rem] leading-snug text-[var(--muted)]" aria-hidden="true">{{ f.label }}</span>
                        </dd>
                      </div>
                    }
                  </dl>

                  <div class="mt-9 flex flex-wrap items-center gap-3">
                    <a
                      appMagnetic
                      [routerLink]="['/projects', p.slug]"
                      class="btn bg-[var(--accent)] text-[var(--bg)]"
                      [style.--fill]="p.theme.ink"
                    >
                      <span>Read the case study</span><svg [lucideIcon]="ico.ArrowUpRight" [size]="17"></svg>
                      <span class="sr-only">: {{ p.name }}</span>
                    </a>
                    @if (p.liveUrl) {
                      <a appMagnetic [href]="p.liveUrl" target="_blank" rel="noopener noreferrer" class="btn btn-line" [style.--btn-hover-ink]="p.theme.bg">
                        <span>Live app</span><svg [lucideIcon]="ico.ExternalLink" [size]="15"></svg>
                        <span class="sr-only">(opens in a new tab)</span>
                      </a>
                    }
                    @if (p.repoUrl) {
                      <a
                        [href]="p.repoUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="grid size-12 place-items-center rounded-full border border-current/25 transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                        [attr.aria-label]="p.name + ' source code on GitHub (opens in a new tab)'"
                      >
                        <app-social-icon id="github" />
                      </a>
                    }
                  </div>
                </div>

                <!-- Visual -->
                <a
                  [routerLink]="['/projects', p.slug]"
                  data-cursor="View"
                  class="block lg:col-span-7 lg:pl-6"
                  tabindex="-1"
                  aria-hidden="true"
                >
                  <div appTilt="4">
                    @switch (p.slug) {
                      @case ('energy-home') {
                        <app-energy-visual [project]="p" />
                      }
                      @case ('quran-similarities') {
                        <app-quran-visual [project]="p" />
                      }
                      @default {
                        <app-wajbah-visual />
                      }
                    }
                  </div>
                </a>
              </div>
            </div>
          </article>
        }
      </div>

      <app-professional-work />
    </section>
  `,
  styles: `
    @media (min-width: 1024px) and (min-height: 760px) {
      .scene {
        position: sticky;
        top: 0;
        height: 100svh;
      }
    }
    .scene-inner {
      transform-origin: 50% 0%;
      will-change: transform;
    }
  `,
})
export class Work {
  protected readonly ico = ICONS;
  protected readonly projects = PROJECTS;
  private readonly scenes = viewChildren<ElementRef<HTMLElement>>('scene');

  constructor() {
    const motion = inject(MotionService);
    let destroyed = false;
    let revert: (() => void) | undefined;
    inject(DestroyRef).onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    // Stacked scenes: as the next project slides over, the previous one recedes.
    afterNextRender(() => {
      if (motion.reducedMotion()) return;
      void motion.load().then(({ gsap }) => {
        if (destroyed) return;
        const mm = gsap.matchMedia();
        mm.add(STACK_QUERY, () => {
          const els = this.scenes().map((s) => s.nativeElement);
          els.slice(0, -1).forEach((scene, i) => {
            const inner = scene.querySelector<HTMLElement>('.scene-inner');
            gsap.to(inner, {
              scale: 0.9,
              opacity: 0.35,
              ease: 'none',
              scrollTrigger: { trigger: els[i + 1], start: 'top bottom', end: 'top top', scrub: true },
            });
          });
        });
        revert = () => mm.revert();
      });
    });
  }
}
