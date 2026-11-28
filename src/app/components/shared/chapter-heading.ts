import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Shared chapter title block: number, kicker, display heading and lead.
 * Project the title with <ng-container title>…</ng-container>.
 */
@Component({
  selector: 'app-chapter-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header [class]="center() ? 'mx-auto max-w-3xl text-center' : 'max-w-4xl'">
      <p data-reveal class="eyebrow mb-5 flex items-center gap-3" [class.justify-center]="center()">
        <span class="font-display text-[0.8rem] tracking-normal text-ink/60">{{ number() }}</span>
        <span class="h-px w-8 bg-gradient-to-r from-cyan to-transparent" aria-hidden="true"></span>
        {{ kicker() }}
      </p>
      <h2 [id]="headingId()" data-reveal class="font-display text-[clamp(2rem,5.6vw,4.4rem)] leading-[1.02] font-semibold tracking-[-0.025em]">
        <ng-content select="[title]" />
      </h2>
      @if (lead()) {
        <p data-reveal class="mt-5 text-base leading-relaxed text-mist md:text-lg" [class]="center() ? 'mx-auto max-w-2xl' : 'max-w-2xl'">{{ lead() }}</p>
      }
    </header>
  `,
})
export class ChapterHeading {
  readonly headingId = input.required<string>();
  readonly number = input.required<string>();
  readonly kicker = input.required<string>();
  readonly lead = input<string>();
  readonly center = input(false);
}
