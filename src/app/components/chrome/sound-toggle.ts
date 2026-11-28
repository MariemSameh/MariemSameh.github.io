import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, effect, inject, input, viewChild } from '@angular/core';
import { sound } from '../../lib/audio';
import { soundSignal } from '../../lib/media';

/** Visible Sound ON/OFF control with a tiny live equalizer driven by the audio analyser. */
@Component({
  selector: 'app-sound-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="toggle()"
      data-no-autosound
      [attr.aria-pressed]="on()"
      [attr.aria-label]="on() ? 'Turn sound off (M)' : 'Turn sound on (M)'"
      [title]="on() ? 'Sound on · press M to mute' : 'Sound off · press M to enable'"
      [attr.data-cursor]="on() ? 'Mute' : 'Sound'"
      class="group inline-flex h-10 items-center gap-2.5 rounded-full border border-mist/15 bg-deep/90 px-3.5 font-mono text-[11px] tracking-[0.16em] text-mist uppercase transition hover:border-cyan/50 hover:text-ink"
    >
      <span #bars aria-hidden="true" class="flex h-3.5 items-end gap-[3px]">
        @for (h of idle; track $index) {
          <span class="block h-full w-[2px] origin-bottom rounded-full transition-colors" [class]="on() ? 'bg-cyan' : 'bg-mist/50'" [style.transform]="on() ? null : 'scaleY(' + h + ')'"></span>
        }
      </span>
      @if (!compact()) {
        <span>{{ on() ? 'Sound on' : 'Sound off' }}</span>
      }
    </button>
  `,
})
export class SoundToggle {
  readonly compact = input(false);
  protected readonly on = soundSignal;
  protected readonly idle = [0.3, 0.55, 0.4, 0.25];
  private readonly bars = viewChild.required<ElementRef<HTMLSpanElement>>('bars');

  constructor() {
    let raf = 0;
    effect((onCleanup) => {
      if (!this.on()) return;
      const bars = Array.from(this.bars().nativeElement.children) as HTMLElement[];
      const loop = (t: number) => {
        const lvl = sound.level();
        bars.forEach((b, i) => {
          const v = 0.25 + Math.abs(Math.sin(t * 0.004 + i * 1.3)) * 0.45 + lvl * 0.6;
          b.style.transform = `scaleY(${Math.min(1, v)})`;
        });
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      onCleanup(() => cancelAnimationFrame(raf));
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(raf));
  }

  protected toggle() {
    const wasOn = this.on();
    sound.toggle();
    if (!wasOn) window.setTimeout(() => sound.click(), 60);
  }
}
