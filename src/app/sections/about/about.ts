import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ABOUT } from '../../content/about';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SpotlightDirective } from '../../core/motion/spotlight.directive';
import { SectionHeading } from '../../shared/section-heading/section-heading';

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionHeading, RevealDirective, SpotlightDirective, LucideDynamicIcon],
  host: { class: 'block' },
  template: `
    <section id="about" aria-labelledby="about-title" class="relative py-24 md:py-36">
      <div class="container-x">
        <app-section-heading
          index="01"
          path="/about"
          title="Engineer by training,"
          accentWord="builder by nature."
          headingId="about-title"
        />

        <div class="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <!-- Left: lead + facts (sticky on desktop) -->
          <aside class="lg:col-span-5">
            <div class="lg:sticky lg:top-28">
              <blockquote appReveal class="relative pl-6">
                <span
                  class="absolute top-1 bottom-1 left-0 w-px bg-gradient-to-b from-brass via-brass/40 to-transparent"
                  aria-hidden="true"
                ></span>
                <p class="display text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.25] text-paper/95">{{ about.lead }}</p>
              </blockquote>

              <dl appReveal stagger class="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
                @for (fact of about.facts; track fact.label) {
                  <div data-reveal class="bg-ink-950 p-5">
                    <dt class="eyebrow !text-[0.65rem]">{{ fact.label }}</dt>
                    <dd class="mt-2 text-[0.95rem] text-paper">{{ fact.value }}</dd>
                  </div>
                }
              </dl>
            </div>
          </aside>

          <!-- Right: story, principles, exploring -->
          <div class="lg:col-span-7 lg:pl-8">
            <div appReveal stagger class="space-y-6 text-[1.08rem] leading-[1.8] text-mist">
              @for (p of about.paragraphs; track $index) {
                <p data-reveal>{{ p }}</p>
              }
            </div>

            <h3 class="eyebrow mt-16 mb-6">How I approach problems</h3>
            <ul appReveal stagger class="grid gap-4 sm:grid-cols-2">
              @for (pr of about.principles; track pr.title; let i = $index) {
                <li data-reveal appSpotlight class="surface overflow-hidden p-6">
                  <div class="relative z-10">
                    <div class="mb-5 flex items-center justify-between">
                      <span class="grid size-10 place-items-center rounded-xl border border-brass/25 bg-brass/10 text-brass">
                        <svg [lucideIcon]="pr.icon" [size]="19" [strokeWidth]="1.6"></svg>
                      </span>
                      <span class="font-mono text-xs text-fog/70">0{{ i + 1 }}</span>
                    </div>
                    <h4 class="text-[1.05rem] font-semibold tracking-tight">{{ pr.title }}</h4>
                    <p class="mt-2 text-[0.95rem] leading-relaxed text-fog">{{ pr.body }}</p>
                  </div>
                </li>
              }
            </ul>

            <div appReveal class="mt-12 rounded-2xl border border-dashed border-tide/25 bg-tide/[0.03] p-6">
              <p class="eyebrow mb-4 flex items-center gap-2 !text-tide">
                <span class="size-1.5 animate-pulse-dot rounded-full bg-tide"></span> Currently exploring
              </p>
              <ul class="flex flex-wrap gap-2">
                @for (topic of about.exploring; track topic) {
                  <li class="chip">{{ topic }}</li>
                }
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class About {
  protected readonly about = ABOUT;
}
