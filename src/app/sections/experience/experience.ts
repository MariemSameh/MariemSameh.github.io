import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon, type LucideIconData } from '@lucide/angular';
import type { TimelineEntry } from '../../content/models';
import { TIMELINE } from '../../content/experience';
import { MotionService } from '../../core/motion/motion.service';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SectionHeading } from '../../shared/section-heading/section-heading';
import { ICONS } from '../../core/icons/icons';

const KIND_META: Record<TimelineEntry['kind'], { label: string; icon: LucideIconData }> = {
  work: { label: 'Work', icon: ICONS.Briefcase },
  training: { label: 'Professional training', icon: ICONS.Rocket },
  education: { label: 'Education', icon: ICONS.GraduationCap },
};

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionHeading, RevealDirective, RouterLink, LucideDynamicIcon],
  host: { class: 'block' },
  template: `
    <section id="journey" aria-labelledby="journey-title" class="relative py-24 md:py-36">
      <div class="container-x">
        <app-section-heading
          index="04"
          path="/journey"
          title="Experience &"
          accentWord="education."
          headingId="journey-title"
          intro="From a CS & AI degree to intensive full-stack training, and now building production platforms."
        />

        <ol #track class="relative">
          <!-- Rail -->
          <span class="absolute top-2 bottom-2 left-[0.6875rem] w-px bg-line md:left-[calc(25%+0.6875rem)]" aria-hidden="true"></span>
          <span
            #progress
            class="absolute top-2 bottom-2 left-[0.6875rem] w-px origin-top bg-gradient-to-b from-brass via-brass/70 to-tide md:left-[calc(25%+0.6875rem)]"
            aria-hidden="true"
          ></span>

          @for (entry of timeline; track entry.id) {
            <li class="relative grid gap-4 pb-14 pl-12 last:pb-0 md:grid-cols-4 md:gap-10 md:pl-0">
              <!-- Period (left column on desktop) -->
              <div appReveal class="md:pt-1 md:pr-10 md:text-right">
                <p class="font-mono text-sm text-paper">{{ entry.period }}</p>
                <p class="eyebrow mt-1.5 !text-[0.62rem]">{{ kind[entry.kind].label }}</p>
              </div>

              <!-- Node -->
              <span
                class="absolute top-0.5 left-0 grid size-6 place-items-center rounded-full border border-brass/50 bg-ink-950 text-brass md:left-[25%]"
                aria-hidden="true"
              >
                <svg [lucideIcon]="kind[entry.kind].icon" [size]="12" [strokeWidth]="2"></svg>
              </span>

              <!-- Card -->
              <article appReveal [revealDelay]="0.08" class="surface p-6 sm:p-8 md:col-span-3 md:ml-12">
                <h3 class="text-xl font-semibold tracking-tight sm:text-2xl">{{ entry.role }}</h3>
                <p class="mt-1 text-brass-soft">{{ entry.organization }}</p>
                <p class="mt-4 leading-relaxed text-mist">{{ entry.summary }}</p>

                @if (entry.points.length) {
                  <ul class="mt-5 space-y-3">
                    @for (pt of entry.points; track $index) {
                      <li class="relative pl-5 text-[0.95rem] leading-relaxed text-fog">
                        <span class="absolute top-[0.7em] left-0 h-px w-2.5 bg-brass/60" aria-hidden="true"></span>
                        {{ pt }}
                      </li>
                    }
                  </ul>
                }

                <div class="mt-6 flex flex-wrap items-center gap-2">
                  @for (tag of entry.tags; track tag) {
                    <span class="rounded-md border border-white/8 bg-white/[0.03] px-2 py-1 font-mono text-[0.68rem] text-fog">{{
                      tag
                    }}</span>
                  }
                  @if (entry.projectSlug) {
                    <a
                      [routerLink]="['/projects', entry.projectSlug]"
                      class="ml-auto inline-flex items-center gap-1 text-sm text-brass transition-colors hover:text-brass-soft"
                    >
                      View project <svg [lucideIcon]="ico.ArrowUpRight" [size]="15"></svg>
                    </a>
                  }
                </div>
              </article>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Experience {
  protected readonly ico = ICONS;
  protected readonly timeline = TIMELINE;
  protected readonly kind = KIND_META;
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly progress = viewChild.required<ElementRef<HTMLElement>>('progress');

  constructor() {
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    // The brass rail "draws" itself as you scroll through the journey.
    let destroyed = false;
    let revert: (() => void) | undefined;
    destroyRef.onDestroy(() => {
      destroyed = true;
      revert?.();
    });

    afterNextRender(() => {
      if (motion.reducedMotion()) return;
      void motion.loadGsap().then((gsap) => {
        if (destroyed) return;
        const ctx = gsap.context(() => {
          gsap.fromTo(
            this.progress().nativeElement,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: { trigger: this.track().nativeElement, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
            },
          );
        });
        revert = () => ctx.revert();
      });
    });
  }
}
