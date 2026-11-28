import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { ICONS } from '../../core/icons/icons';
import { MagneticDirective } from '../../core/motion/magnetic.directive';
import { MotionService } from '../../core/motion/motion.service';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SocialIcon } from '../../shared/social-icon/social-icon';

/** Closing scene + footer. */
@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RevealDirective, MagneticDirective, SocialIcon],
  host: { class: 'relative z-10 block' },
  template: `
    <section id="contact" aria-labelledby="contact-title" class="grain relative overflow-hidden rounded-t-[2rem] bg-ember text-night md:rounded-t-[2.5rem]">
      <div class="container-x pt-28 pb-10 md:pt-40">
        <p appReveal class="eyebrow">Contact</p>
        <h2 id="contact-title" class="display mt-6 text-[clamp(3.6rem,12.5vw,12rem)]">
          <span appReveal="lines" class="block">Let’s build</span>
          <span appReveal="lines" [revealDelay]="0.08" class="block pl-[0.5em]"><em class="display-i">what’s next.</em></span>
        </h2>

        <div class="mt-14 grid gap-10 lg:grid-cols-12 lg:items-end">
          <p appReveal class="max-w-md text-[1.1rem] leading-relaxed lg:col-span-5">
            Hiring for backend, full-stack or AI-product work, or have a problem that needs a reliable system behind it? My inbox is open,
            and I reply.
          </p>
          <div class="flex flex-wrap items-center gap-3 lg:col-span-7 lg:justify-end">
            <a appMagnetic [href]="'mailto:' + profile.email" class="btn bg-night text-snow hover:text-night focus-visible:text-night" style="--fill: #f3f1ec" data-cursor="Write">
              <svg [lucideIcon]="ico.Mail" [size]="17"></svg><span>{{ profile.email }}</span>
            </a>
            <button
              type="button"
              class="grid size-12 place-items-center rounded-full border border-night/30 transition-colors hover:bg-night hover:text-snow"
              (click)="copy()"
              [attr.aria-label]="copied() ? 'Email copied' : 'Copy email address'"
            >
              <svg [lucideIcon]="copied() ? ico.Check : ico.Copy" [size]="17"></svg>
            </button>
            <span class="sr-only" aria-live="polite">{{ copied() ? 'Email address copied to clipboard' : '' }}</span>
          </div>
        </div>

        <div class="mt-24 grid gap-px overflow-hidden rounded-2xl bg-night/15 sm:grid-cols-3">
          @for (s of profile.socials; track s.id) {
            <a
              [href]="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center justify-between bg-ember p-6 transition-colors duration-500 hover:bg-night hover:text-snow"
            >
              <span class="flex items-center gap-3"><app-social-icon [id]="s.id" /> {{ s.label }}</span>
              <span class="font-mono text-xs opacity-70">{{ s.handle }}</span>
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          }
          <a
            [href]="profile.cvUrl"
            [attr.download]="profile.cvFileName"
            class="group flex items-center justify-between bg-ember p-6 transition-colors duration-500 hover:bg-night hover:text-snow"
          >
            <span class="flex items-center gap-3"><svg [lucideIcon]="ico.Download" [size]="18"></svg> Download CV</span>
            <span class="font-mono text-xs opacity-70">PDF</span>
          </a>
        </div>

        <footer class="mt-20 flex flex-col gap-4 border-t border-night/20 pt-6 font-mono text-[0.68rem] tracking-[0.12em] uppercase sm:flex-row sm:items-center sm:justify-between">
          <span>© {{ year }} {{ profile.fullName }}</span>
          <span>Designed &amp; engineered in Angular · GSAP</span>
          <button type="button" class="link-u w-fit uppercase" (click)="top()">Back to top ↑</button>
        </footer>
      </div>

      <!-- Giant signature -->
      <p class="display pointer-events-none -mb-[0.18em] text-center text-[24vw] leading-[0.8] text-night/[0.07] select-none" aria-hidden="true">
        Mariem
      </p>
    </section>
  `,
})
export class Contact {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();
  protected readonly copied = signal(false);
  private readonly motion = inject(MotionService);
  private timer?: ReturnType<typeof setTimeout>;

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(false), 2200);
    } catch {
      window.location.href = `mailto:${this.profile.email}`;
    }
  }

  protected top(): void {
    this.motion.scrollToTop();
  }
}
