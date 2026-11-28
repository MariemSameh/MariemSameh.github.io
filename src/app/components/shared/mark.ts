import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The "M" mark: monogram inside an orbit, in the brand gradient. */
@Component({
  selector: 'app-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex', 'aria-hidden': 'true' },
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#55E6F2" />
          <stop offset=".5" stop-color="#4D8DFF" />
          <stop offset="1" stop-color="#9565FF" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="27" fill="none" stroke="url(#mark-g)" stroke-width="2" opacity=".5" />
      <path d="M19 43V21l13 13 13-13v22" fill="none" stroke="url(#mark-g)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `,
})
export class Mark {
  readonly size = input(32);
}
