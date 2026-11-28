import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from '../../content/work';
import { ICONS } from '../../core/icons/icons';
import { RevealDirective } from '../../core/motion/reveal.directive';

/**
 * Professional products (employee contributions, public info only) and smaller side projects.
 * Deliberately set apart from the personal case studies above.
 */
@Component({
  selector: 'app-professional-work',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RevealDirective],
  host: { class: 'relative z-10 block bg-night' },
  template: `
    <div class="container-x py-28 md:py-40">
      <div class="grid gap-8 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <p appReveal class="eyebrow text-ember">In production</p>
          <h3 appReveal="lines" class="display mt-4 text-[clamp(2.4rem,5vw,4.5rem)] text-snow">
            Engineering at <em class="display-i">STONE Middle East</em>
          </h3>
          <p appReveal class="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-fog">
            Products I contribute to as an engineer since Sep 2025. They belong to the company; this is my part of the work, described with
            public information only.
          </p>
        </div>

        <ol appReveal="stagger" class="lg:col-span-8">
          @for (p of products; track p.name; let i = $index) {
            <li data-reveal class="group border-t border-line py-7 last:border-b md:py-9">
              <div class="grid gap-4 md:grid-cols-12 md:gap-6">
                <span class="font-mono text-xs text-fog md:col-span-1 md:pt-3">0{{ i + 1 }}</span>
                <div class="md:col-span-11">
                  <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <h4 class="display text-[clamp(1.9rem,3.6vw,3.2rem)] text-snow transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                      @if (p.url) {
                        <a [href]="p.url" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-3 hover:text-ember" data-cursor="Visit">
                          {{ p.name }}
                          <svg [lucideIcon]="ico.ArrowUpRight" [size]="26" class="opacity-50 transition group-hover:opacity-100"></svg>
                          <span class="sr-only">(opens in a new tab)</span>
                        </a>
                      } @else {
                        {{ p.name }}
                      }
                    </h4>
                    <span class="font-mono text-[0.7rem] tracking-[0.14em] text-fog uppercase">{{ p.kind }}</span>
                  </div>
                  <p class="mt-3 max-w-2xl leading-relaxed text-mist">{{ p.contribution }}</p>
                  <ul class="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                    @for (s of p.stack; track s) {
                      <li class="chip text-fog">{{ s }}</li>
                    }
                  </ul>
                </div>
              </div>
            </li>
          }
        </ol>
      </div>

      <!-- Also built -->
      <div class="mt-28 grid gap-8 lg:grid-cols-12">
        <div class="lg:col-span-4">
          <p appReveal class="eyebrow text-glass">Also built</p>
          <h3 appReveal="lines" class="display mt-4 text-[clamp(2rem,3.6vw,3.2rem)] text-snow">During training</h3>
        </div>
        <ul appReveal="stagger" class="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          @for (s of side; track s.name) {
            <li data-reveal class="flex flex-col rounded-2xl border border-line bg-ink-900 p-6 sm:p-7">
              <p class="font-mono text-[0.68rem] tracking-[0.14em] text-fog uppercase">{{ s.context }}</p>
              <h4 class="mt-3 text-xl font-medium text-snow">{{ s.name }}</h4>
              <p class="mt-2 flex-1 text-[0.95rem] leading-relaxed text-mist">{{ s.description }}</p>
              <p class="mt-4 font-mono text-[0.7rem] text-fog">{{ s.stack.join(' · ') }}</p>
              @if (s.liveUrl || s.repoUrl) {
                <div class="mt-5 flex gap-5 text-sm">
                  @if (s.liveUrl) {
                    <a [href]="s.liveUrl" target="_blank" rel="noopener noreferrer" class="link-u inline-flex items-center gap-1.5 text-snow"
                      >Live demo <svg [lucideIcon]="ico.ArrowUpRight" [size]="14"></svg><span class="sr-only">(opens in a new tab)</span></a
                    >
                  }
                  @if (s.repoUrl) {
                    <a [href]="s.repoUrl" target="_blank" rel="noopener noreferrer" class="link-u inline-flex items-center gap-1.5 text-snow"
                      >Code <svg [lucideIcon]="ico.ArrowUpRight" [size]="14"></svg><span class="sr-only">(opens in a new tab)</span></a
                    >
                  }
                </div>
              }
            </li>
          }
        </ul>
      </div>
    </div>
  `,
})
export class ProfessionalWork {
  protected readonly ico = ICONS;
  protected readonly products = PROFESSIONAL_PRODUCTS;
  protected readonly side = SIDE_PROJECTS;
}
