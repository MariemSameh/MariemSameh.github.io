import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RevealDirective, SocialIcon],
  host: { class: 'block' },
  template: `
    <section id="contact" aria-labelledby="contact-title" class="relative overflow-hidden py-24 md:py-36">
      <div class="container-x">
        <div appReveal class="contact-card relative overflow-hidden rounded-[2rem] p-px">
          <div class="relative overflow-hidden rounded-[calc(2rem-1px)] bg-ink-900 px-6 py-14 sm:px-12 md:py-20 lg:px-20">
            <div
              class="blueprint pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
              aria-hidden="true"
            ></div>
            <div
              class="pointer-events-none absolute -top-40 -right-40 size-[32rem] rounded-full bg-brass/10 blur-3xl"
              aria-hidden="true"
            ></div>

            <div class="relative z-10 grid gap-14 lg:grid-cols-12 lg:items-end">
              <div class="lg:col-span-7">
                <p class="eyebrow mb-6 flex items-center gap-3">
                  <span class="text-brass">05</span>
                  <span class="h-px w-10 bg-gradient-to-r from-brass/70 to-transparent" aria-hidden="true"></span>
                  /contact
                </p>
                <h2 id="contact-title" class="display text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[0.98]">
                  Let’s build something <em class="display-italic text-brass">thoughtful</em> together.
                </h2>
                <p class="mt-7 max-w-xl text-[1.08rem] leading-relaxed text-mist">
                  Whether you have a role in mind, a project that needs a reliable backend, or just want to talk about APIs and AI, my inbox
                  is open. I read every message.
                </p>

                <div class="mt-10 flex flex-wrap items-center gap-3">
                  <a [href]="'mailto:' + profile.email" class="btn btn-primary group">
                    <svg [lucideIcon]="ico.Mail" [size]="18"></svg>
                    Say hello
                    <svg
                      [lucideIcon]="ico.ArrowUpRight"
                      [size]="16"
                      class="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    ></svg>
                  </a>
                  <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-ghost">
                    <svg [lucideIcon]="ico.Download" [size]="18"></svg>
                    Download CV
                  </a>
                </div>
              </div>

              <div class="space-y-3 lg:col-span-5">
                <!-- Email with copy -->
                <div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-950/60 p-3 pl-5">
                  <div class="min-w-0 flex-1">
                    <p class="eyebrow !text-[0.62rem]">Email</p>
                    <a [href]="'mailto:' + profile.email" class="mt-1 block truncate text-paper transition-colors hover:text-brass">{{
                      profile.email
                    }}</a>
                  </div>
                  <button
                    type="button"
                    class="icon-btn shrink-0"
                    (click)="copyEmail()"
                    [attr.aria-label]="copied() ? 'Email copied' : 'Copy email address'"
                  >
                    @if (copied()) {
                      <svg [lucideIcon]="ico.Check" [size]="18" class="text-tide"></svg>
                    } @else {
                      <svg [lucideIcon]="ico.Copy" [size]="18"></svg>
                    }
                  </button>
                </div>
                <p class="sr-only" aria-live="polite">{{ copied() ? 'Email address copied to clipboard' : '' }}</p>

                @for (s of profile.socials; track s.id) {
                  <a
                    [href]="s.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-950/60 p-3 pr-5 transition duration-300 hover:border-brass/40 hover:bg-ink-850"
                  >
                    <span
                      class="grid size-11 place-items-center rounded-xl bg-white/5 text-mist transition-colors group-hover:bg-brass group-hover:text-ink-950"
                    >
                      <app-social-icon [id]="s.id" [size]="18" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block text-paper">{{ s.label }}</span>
                      <span class="block truncate font-mono text-xs text-fog">{{ s.handle }}</span>
                    </span>
                    <svg
                      [lucideIcon]="ico.ArrowUpRight"
                      [size]="18"
                      class="text-fog transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brass"
                    ></svg>
                    <span class="sr-only">(opens in a new tab)</span>
                  </a>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .contact-card {
      background: linear-gradient(
        135deg,
        rgb(232 184 109 / 0.55),
        rgb(255 255 255 / 0.06) 35%,
        rgb(255 255 255 / 0.04) 65%,
        rgb(111 202 185 / 0.45)
      );
    }
  `,
})
export class Contact {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly copied = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(false), 2200);
    } catch {
      window.location.href = `mailto:${this.profile.email}`;
    }
  }
}
