import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, SocialIcon],
  template: `
    <footer class="border-t border-line">
      <div class="container-x flex flex-col gap-6 py-10 text-sm text-fog md:flex-row md:items-center md:justify-between">
        <p>© {{ year }} {{ profile.fullName }}. Designed &amp; built with Angular, Tailwind CSS and GSAP.</p>
        <div class="flex items-center gap-5">
          @for (s of profile.socials; track s.id) {
            <a
              [href]="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 transition-colors hover:text-paper"
            >
              <app-social-icon [id]="s.id" [size]="15" />
              {{ s.label }}
              <span class="sr-only">(opens in a new tab)</span>
            </a>
          }
          <a href="#top" class="inline-flex items-center gap-1 transition-colors hover:text-brass">
            Back to top <svg [lucideIcon]="ico.ArrowUpRight" [size]="14" class="-rotate-45"></svg>
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();
}
