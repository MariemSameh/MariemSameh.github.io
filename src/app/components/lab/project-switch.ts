import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { sound } from '../../lib/audio';

/** Segmented control choosing which project a lab tool shows. */
@Component({
  selector: 'app-project-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-3">
      <span class="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">{{ label() }}</span>
      <div role="radiogroup" [attr.aria-label]="label()" class="flex flex-wrap gap-1 rounded-full border border-mist/12 bg-void/50 p-1">
        @for (o of options(); track o.slug; let i = $index) {
          <button
            type="button"
            role="radio"
            [attr.aria-checked]="value() === i"
            (click)="pick(i)"
            class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition"
            [class]="value() === i ? 'bg-gradient-to-r from-cyan/90 to-electric/90 text-void' : 'text-mist hover:text-ink'"
          >
            {{ o.label }}
          </button>
        }
      </div>
    </div>
  `,
})
export class ProjectSwitch {
  readonly options = input.required<readonly { slug: string; label: string }[]>();
  readonly value = input.required<number>();
  readonly label = input.required<string>();
  readonly valueChange = output<number>();

  protected pick(i: number) {
    sound.click();
    this.valueChange.emit(i);
  }
}
