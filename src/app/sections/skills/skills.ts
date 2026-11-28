import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { SKILL_GROUPS } from '../../content/skills';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SpotlightDirective } from '../../core/motion/spotlight.directive';
import { SectionHeading } from '../../shared/section-heading/section-heading';
import { TechChip } from '../../shared/tech-chip/tech-chip';

@Component({
  selector: 'app-skills',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionHeading, RevealDirective, SpotlightDirective, TechChip, LucideDynamicIcon],
  host: { class: 'block' },
  template: `
    <section id="skills" aria-labelledby="skills-title" class="relative py-24 md:py-36">
      <div
        class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_80%_30%,rgb(26_39_66/0.55),transparent)]"
        aria-hidden="true"
      ></div>
      <div class="container-x">
        <app-section-heading
          index="02"
          path="/skills"
          title="The toolkit"
          accentWord="I build with."
          headingId="skills-title"
          intro="Grouped by where they live in a system. No percentages: what matters is what I have shipped with them."
        />

        <ul appReveal stagger class="grid auto-rows-auto grid-flow-dense gap-4 md:grid-cols-2 lg:grid-cols-3">
          @for (group of groups; track group.id) {
            <li data-reveal appSpotlight class="surface group overflow-hidden p-6 sm:p-7" [class]="spanClass[group.span]">
              <div class="relative z-10 flex h-full flex-col">
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <h3 class="text-xl font-semibold tracking-tight">{{ group.title }}</h3>
                    <p class="mt-2 max-w-md text-[0.93rem] leading-relaxed text-fog">{{ group.caption }}</p>
                  </div>
                  <span
                    class="grid size-11 shrink-0 place-items-center rounded-2xl border border-white/10 bg-ink-800 text-brass transition duration-500 group-hover:rotate-[-6deg] group-hover:border-brass/40"
                    aria-hidden="true"
                  >
                    <svg [lucideIcon]="group.icon" [size]="20" [strokeWidth]="1.6"></svg>
                  </span>
                </div>
                @if (group.span === 'tall') {
                  <!-- Decorative schema stack fills the tall card's middle -->
                  <svg
                    viewBox="0 0 120 120"
                    class="mx-auto my-8 hidden w-28 flex-1 text-brass/45 md:block"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1"
                    aria-hidden="true"
                  >
                    <ellipse cx="60" cy="22" rx="36" ry="10" />
                    <path d="M24 22v24c0 5.5 16 10 36 10s36-4.5 36-10V22" />
                    <path d="M24 46v24c0 5.5 16 10 36 10s36-4.5 36-10V46" stroke-opacity=".7" />
                    <path d="M24 70v24c0 5.5 16 10 36 10s36-4.5 36-10V70" stroke-opacity=".4" />
                  </svg>
                }
                <ul
                  class="mt-7 flex flex-wrap gap-2.5"
                  [class]="group.span === 'tall' ? 'md:mt-auto md:flex-col md:items-start' : ''"
                  [attr.aria-label]="group.title + ' technologies'"
                >
                  @for (t of group.items; track t.name) {
                    <li><app-tech-chip [tech]="t" /></li>
                  }
                </ul>
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class Skills {
  protected readonly groups = SKILL_GROUPS;
  protected readonly spanClass = {
    wide: 'md:col-span-2 lg:col-span-2',
    tall: 'md:row-span-2',
    full: 'md:col-span-2 lg:col-span-3',
    regular: '',
  } as const;
}
