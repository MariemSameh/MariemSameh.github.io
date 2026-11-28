import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROJECTS } from '../../content/projects';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SpotlightDirective } from '../../core/motion/spotlight.directive';
import { ProjectCover } from '../../shared/project-cover/project-cover';
import { SectionHeading } from '../../shared/section-heading/section-heading';
import { TechChip } from '../../shared/tech-chip/tech-chip';
import { ProjectLinks } from './project-links';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-projects',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RouterLink, SectionHeading, RevealDirective, SpotlightDirective, ProjectCover, TechChip, ProjectLinks],
  host: { class: 'block' },
  template: `
    <section id="projects" aria-labelledby="projects-title" class="relative py-24 md:py-36">
      <div class="container-x">
        <app-section-heading
          index="03"
          path="/work"
          title="Selected"
          accentWord="work."
          headingId="projects-title"
          intro="A few projects I have designed and built, from REST APIs to AI-powered tools. Open any project for the full case study."
        />

        <ol class="space-y-8 md:space-y-12">
          @for (p of projects; track p.slug; let i = $index; let odd = $odd) {
            <li appReveal>
              <article
                appSpotlight
                [attr.data-accent]="p.accent"
                [attr.aria-labelledby]="'project-' + p.slug"
                class="surface group grid overflow-hidden transition-[border-color] duration-500 hover:border-[color:rgb(var(--accent-rgb)/0.35)] lg:grid-cols-12"
                style="--spot: rgb(var(--accent-rgb) / 0.09)"
              >
                <a
                  [routerLink]="['/projects', p.slug]"
                  class="relative block aspect-[16/11] overflow-hidden border-b border-line sm:aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[28rem] lg:border-b-0"
                  [class]="odd ? 'lg:order-2 lg:border-l' : 'lg:border-r'"
                  tabindex="-1"
                  aria-hidden="true"
                >
                  <app-project-cover [project]="p" class="h-full" />
                </a>

                <div class="relative z-10 flex flex-col p-7 sm:p-9 lg:col-span-5 lg:p-10">
                  <div class="flex items-center justify-between gap-4">
                    <p class="eyebrow" style="color: var(--accent)">{{ p.kicker }}</p>
                    <span class="font-display text-5xl leading-none text-white/[0.07] italic select-none" aria-hidden="true"
                      >0{{ i + 1 }}</span
                    >
                  </div>

                  <h3 [id]="'project-' + p.slug" class="display mt-3 text-[clamp(2rem,3.4vw,2.75rem)] leading-tight">
                    <a [routerLink]="['/projects', p.slug]" class="link-underline">{{ p.name }}</a>
                  </h3>
                  @if (p.highlight) {
                    <p class="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-mist">
                      <span class="size-1.5 rounded-full" style="background: var(--accent)"></span>{{ p.highlight }}
                    </p>
                  }
                  <p class="mt-5 leading-relaxed text-fog">{{ p.summary }}</p>

                  <ul class="mt-6 space-y-2.5" aria-label="Key features">
                    @for (f of p.features.slice(0, 3); track f) {
                      <li class="flex gap-3 text-[0.93rem] text-mist">
                        <svg [lucideIcon]="ico.Check" [size]="16" class="mt-0.5 shrink-0" style="color: var(--accent)"></svg>
                        {{ f }}
                      </li>
                    }
                  </ul>

                  <ul class="mt-7 flex flex-wrap gap-2" aria-label="Tech stack">
                    @for (t of p.stack; track t.name) {
                      <li><app-tech-chip [tech]="t" [compact]="true" /></li>
                    }
                  </ul>

                  <div class="mt-auto flex flex-wrap items-center gap-2.5 pt-9">
                    <a [routerLink]="['/projects', p.slug]" class="btn btn-primary group/cta !min-h-10 !px-5 text-sm">
                      Case study
                      <svg
                        [lucideIcon]="ico.ArrowUpRight"
                        [size]="16"
                        class="transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                      ></svg>
                      <span class="sr-only">: {{ p.name }}</span>
                    </a>
                    <app-project-links [project]="p" />
                  </div>
                </div>
              </article>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly ico = ICONS;
  protected readonly projects = PROJECTS;
}
