import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RevealDirective } from '../../core/motion/reveal.directive';

/**
 * Consistent section header: index + route-like path, a display title,
 * and an optional intro. The path motif ("/about") ties sections to the
 * backend/API identity of the site.
 */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective],
  template: `
    <header appReveal class="mb-12 grid gap-6 md:mb-16 lg:grid-cols-12 lg:items-end">
      <div class="lg:col-span-7">
        <p class="eyebrow mb-5 flex items-center gap-3">
          <span class="text-brass">{{ index() }}</span>
          <span class="h-px w-10 bg-gradient-to-r from-brass/70 to-transparent" aria-hidden="true"></span>
          <span>{{ path() }}</span>
        </p>
        <h2 [id]="headingId()" class="display text-[clamp(2.3rem,5.5vw,4.25rem)] leading-[1.02]">
          {{ title() }}
          @if (accentWord()) {
            <em class="display-italic text-brass">{{ accentWord() }}</em>
          }
        </h2>
      </div>
      @if (intro()) {
        <p class="max-w-xl text-[1.05rem] leading-relaxed text-fog lg:col-span-5 lg:justify-self-end">{{ intro() }}</p>
      }
    </header>
  `,
})
export class SectionHeading {
  readonly index = input.required<string>();
  readonly path = input.required<string>();
  readonly title = input.required<string>();
  readonly accentWord = input<string>();
  readonly intro = input<string>();
  readonly headingId = input<string>();
}
