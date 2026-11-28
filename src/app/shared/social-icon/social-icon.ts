import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { BRAND_MARKS } from '../../core/icons/brand-marks';
import type { SocialLink } from '../../content/models';
import { ICONS } from '../../core/icons/icons';

const LINKEDIN_PATH =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';

/** Brand glyph for a social link. Decorative: label it on the parent link. */
@Component({
  selector: 'app-social-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon],
  host: { class: 'inline-flex', 'aria-hidden': 'true' },
  template: `
    @switch (id()) {
      @case ('github') {
        <svg viewBox="0 0 24 24" [attr.width]="size()" [attr.height]="size()" fill="currentColor"><path [attr.d]="github" /></svg>
      }
      @case ('linkedin') {
        <svg viewBox="0 0 24 24" [attr.width]="size()" [attr.height]="size()" fill="currentColor"><path [attr.d]="linkedin" /></svg>
      }
      @default {
        <svg [lucideIcon]="ico.Mail" [size]="size()" [strokeWidth]="1.75"></svg>
      }
    }
  `,
})
export class SocialIcon {
  protected readonly ico = ICONS;
  readonly id = input.required<SocialLink['id']>();
  readonly size = input(18);
  protected readonly github = BRAND_MARKS.github.path;
  protected readonly linkedin = LINKEDIN_PATH;
}
