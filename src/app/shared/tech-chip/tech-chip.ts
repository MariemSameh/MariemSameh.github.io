import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BRAND_MARKS } from '../../core/icons/brand-marks';
import type { Tech } from '../../content/models';

/** A technology label with its brand mark (or an elegant monogram fallback). */
@Component({
  selector: 'app-tech-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <span
      class="group/chip inline-flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.025] pr-3.5 pl-2 text-mist transition duration-300 hover:-translate-y-0.5 hover:border-brass/40 hover:text-paper"
      [class]="compact() ? 'py-1.5 text-[0.8rem]' : 'py-2 text-sm'"
    >
      <span
        class="grid shrink-0 place-items-center rounded-lg bg-ink-700/70 text-fog ring-1 ring-white/5 transition-colors duration-300 group-hover/chip:text-brass"
        [class]="compact() ? 'size-6' : 'size-7'"
        aria-hidden="true"
      >
        @if (mark(); as m) {
          <svg viewBox="0 0 24 24" class="size-3.5" fill="currentColor"><path [attr.d]="m.path" /></svg>
        } @else {
          <span class="font-mono text-[0.62rem] leading-none font-semibold tracking-tight">{{
            tech().monogram ?? tech().name.slice(0, 2)
          }}</span>
        }
      </span>
      {{ tech().name }}
    </span>
  `,
})
export class TechChip {
  readonly tech = input.required<Tech>();
  readonly compact = input(false);
  protected readonly mark = computed(() => {
    const key = this.tech().brand;
    return key ? BRAND_MARKS[key] : null;
  });
}
