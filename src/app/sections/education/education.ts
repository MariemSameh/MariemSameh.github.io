import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { EDUCATION } from '../../content/experience';
import { ICONS } from '../../core/icons/icons';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { TiltDirective } from '../../core/motion/tilt.directive';

@Component({
  selector: 'app-education',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, TiltDirective, RouterLink, LucideDynamicIcon],
  host: { class: 'relative z-10 block bg-night' },
  template: `
    <section id="education" aria-labelledby="education-title" class="py-28 md:py-40">
      <div class="container-x">
        <h2 id="education-title" appReveal="lines" class="display text-[clamp(3rem,9vw,8.5rem)] text-snow">
          Education <span class="display-i text-glass">&amp;</span> certification
        </h2>

        <ul appReveal="stagger" class="mt-16 grid gap-5 md:grid-cols-2">
          @for (e of education; track e.title) {
            <li data-reveal>
              <article
                appTilt="5"
                class="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-ink-900 p-8 sm:p-10"
              >
                <div
                  class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style="background: radial-gradient(500px circle at var(--mx, 50%) var(--my, 50%), rgb(168 198 238 / 0.1), transparent 60%)"
                  aria-hidden="true"
                ></div>
                <div class="relative flex items-center justify-between font-mono text-[0.68rem] tracking-[0.14em] uppercase">
                  <span class="text-ember">{{ e.kind === 'degree' ? 'Degree' : 'Certificate' }}</span>
                  <span class="text-fog">{{ e.period }}</span>
                </div>
                <h3 class="display relative mt-10 text-[clamp(1.9rem,3vw,2.7rem)] text-snow">{{ e.title }}</h3>
                <p class="relative mt-2 text-lg text-glass">{{ e.institution }}</p>
                <p class="relative mt-6 flex-1 leading-relaxed text-mist">{{ e.detail }}</p>
                @if (e.projectSlug) {
                  <a [routerLink]="['/projects', e.projectSlug]" class="link-u relative mt-6 inline-flex w-fit items-center gap-1.5 text-snow">
                    See the project <svg [lucideIcon]="ico.ArrowUpRight" [size]="15"></svg>
                  </a>
                }
              </article>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class Education {
  protected readonly ico = ICONS;
  protected readonly education = EDUCATION;
}
