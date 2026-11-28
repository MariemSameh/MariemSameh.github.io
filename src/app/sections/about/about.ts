import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ABOUT } from '../../content/about';
import { PROFILE } from '../../content/profile';
import { ParallaxDirective } from '../../core/motion/parallax.directive';
import { RevealDirective } from '../../core/motion/reveal.directive';

/** The one light "paper" spread on the site: an editorial break in the dark rhythm. */
@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, ParallaxDirective],
  host: { class: 'relative z-10 block' },
  template: `
    <section id="about" aria-labelledby="about-title" class="rounded-t-[2rem] bg-paper py-28 text-paper-ink md:rounded-t-[2.5rem] md:py-40">
      <div class="container-x">
        <div class="flex items-center justify-between border-b border-paper-ink/15 pb-5 font-mono text-[0.7rem] tracking-[0.16em] uppercase">
          <span>About</span>
          <span class="text-paper-muted">{{ profile.fullName }} · {{ profile.location }}</span>
        </div>

        <div class="mt-14 grid gap-14 lg:grid-cols-12 lg:gap-10">
          <!-- Portrait -->
          <figure class="lg:col-span-4">
            <div appReveal="clip" class="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-paper-2">
              <img
                appParallax="6"
                [parallaxScale]="1.12"
                [src]="profile.photo.close"
                [alt]="profile.photo.alt"
                width="700"
                height="875"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover"
              />
            </div>
            <figcaption class="mt-4 flex justify-between font-mono text-[0.68rem] tracking-[0.14em] text-paper-muted uppercase">
              <span>Software Engineer</span><span>Giza</span>
            </figcaption>
          </figure>

          <!-- Story -->
          <div class="lg:col-span-8 lg:pl-10">
            <h2 id="about-title" appReveal="lines" class="display text-[clamp(2.5rem,5.6vw,5.4rem)]">
              {{ about.lead }}
            </h2>
            <div class="mt-12 grid gap-8 md:grid-cols-2">
              @for (p of about.paragraphs; track $index) {
                <p
                  appReveal
                  [revealDelay]="$index * 0.06"
                  class="leading-[1.75] text-paper-ink/80"
                  [class]="$first ? 'text-[1.2rem] md:col-span-2 md:max-w-3xl' : 'text-[1.02rem]'"
                >
                  {{ p }}
                </p>
              }
            </div>

            <h3 class="eyebrow mt-20 text-paper-muted">How I work</h3>
            <ol appReveal="stagger" class="mt-6 grid border-t border-paper-ink/15 sm:grid-cols-2">
              @for (pr of about.principles; track pr.title; let i = $index) {
                <li data-reveal class="border-b border-paper-ink/15 py-6 sm:pr-8 sm:odd:border-r sm:even:pl-8">
                  <span class="font-mono text-xs text-[#b4553a]">0{{ i + 1 }}</span>
                  <h4 class="display mt-2 text-[1.7rem]">{{ pr.title }}</h4>
                  <p class="mt-2 leading-relaxed text-paper-muted">{{ pr.body }}</p>
                </li>
              }
            </ol>

            <dl class="mt-12 flex flex-wrap gap-x-12 gap-y-6">
              @for (f of about.facts; track f.value) {
                <div>
                  <dt class="font-mono text-[0.68rem] tracking-[0.14em] text-paper-muted uppercase">{{ f.label }}</dt>
                  <dd class="display mt-1 text-3xl">{{ f.value }}</dd>
                </div>
              }
            </dl>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class About {
  protected readonly about = ABOUT;
  protected readonly profile = PROFILE;
}
