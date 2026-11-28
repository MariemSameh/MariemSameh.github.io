import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EXPERIENCE } from '../../content/experience';
import { RevealDirective } from '../../core/motion/reveal.directive';

@Component({
  selector: 'app-experience',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective],
  host: { class: 'relative z-10 block bg-night' },
  template: `
    <section id="experience" aria-labelledby="experience-title" class="py-28 md:py-40">
      <div class="container-x">
        <div class="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="experience-title" appReveal="lines" class="display text-[clamp(3rem,9vw,8.5rem)] text-snow lg:col-span-8">
            Experience
          </h2>
          <p appReveal class="max-w-sm text-mist lg:col-span-4 lg:justify-self-end">
            Where I learned to ship: intensive training, then production platforms used by real businesses.
          </p>
        </div>

        <ol class="mt-16">
          @for (e of experience; track e.id) {
            <li appReveal class="grid gap-6 border-t border-line py-12 last:border-b lg:grid-cols-12 lg:gap-10">
              <div class="lg:col-span-4">
                <p class="font-mono text-sm text-ember">{{ e.period }}</p>
                <h3 class="display mt-4 text-[clamp(2rem,3.4vw,3rem)] text-snow">{{ e.role }}</h3>
                <p class="mt-2 text-lg text-glass">{{ e.organization }}</p>
              </div>
              <div class="lg:col-span-8">
                <p class="font-display text-[1.35rem] leading-snug text-snow/90">{{ e.summary }}</p>
                <ul class="mt-6 space-y-4">
                  @for (pt of e.points; track $index) {
                    <li class="grid grid-cols-[1.5rem_1fr] text-[0.98rem] leading-relaxed text-mist">
                      <span class="font-mono text-xs text-fog/70 pt-1">{{ $index + 1 }}</span>{{ pt }}
                    </li>
                  }
                </ul>
                <ul class="mt-7 flex flex-wrap gap-2" aria-label="Technologies">
                  @for (t of e.tags; track t) {
                    <li class="chip text-fog">{{ t }}</li>
                  }
                </ul>
              </div>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Experience {
  protected readonly experience = EXPERIENCE;
}
