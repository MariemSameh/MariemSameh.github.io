import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, effect, inject, viewChild } from '@angular/core';
import { CHAPTERS } from '../../content/profile';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui } from '../../lib/store';
import { ICONS, Icon } from '../shared/icon';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export const SHORTCUTS: readonly (readonly [string, string])[] = [
  ['1 – 6', 'Jump to a chapter'],
  ['T', 'Open the terminal'],
  ['M', 'Sound on / off'],
  ['?', 'Show this panel'],
  ['Esc', 'Close windows and dialogs'],
  ['↑↑↓↓←→←→ B A', 'You will see'],
];

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

/** Global keyboard shortcuts + the Konami code easter egg. Call once from the root component. */
export function installGlobalShortcuts(destroyRef: DestroyRef) {
  let konami = 0;
  const onKey = (e: KeyboardEvent) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
    if (konami === KONAMI.length) {
      konami = 0;
      sound.whoosh();
      ui.warp();
      return;
    }
    if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-6]$/.test(e.key)) {
      const c = CHAPTERS[Number(e.key) - 1];
      if (c) {
        sound.whoosh();
        navigate(c.id);
      }
    } else if (key === 't') {
      e.preventDefault();
      sound.open();
      navigate('os:terminal');
    } else if (key === 'm') {
      sound.toggle();
    } else if (e.key === '?') {
      ui.setShortcuts(!ui.shortcutsOpen());
    }
  };
  window.addEventListener('keydown', onKey);
  destroyRef.onDestroy(() => window.removeEventListener('keydown', onKey));
}

@Component({
  selector: 'app-shortcuts-dialog',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-[70] grid place-items-center bg-void/60 p-4 backdrop-blur-sm" animate.enter="anim-fade-in" animate.leave="anim-fade-out" (click)="close()">
        <div role="dialog" aria-modal="true" aria-labelledby="shortcuts-title" class="anim-pop-in glass-strong glow-border w-full max-w-md rounded-3xl p-6" (click)="$event.stopPropagation()">
          <div class="mb-5 flex items-center justify-between">
            <h2 id="shortcuts-title" class="font-display text-lg">Keyboard shortcuts</h2>
            <button #closeBtn type="button" aria-label="Close" (click)="close()" class="grid h-9 w-9 place-items-center rounded-full border border-mist/20 hover:border-cyan/60">
              <app-icon [icon]="I.X" />
            </button>
          </div>
          <dl class="divide-y divide-mist/10">
            @for (s of shortcuts; track s[0]) {
              <div class="flex items-center justify-between gap-4 py-2.5">
                <dt><kbd class="rounded-md border border-mist/25 bg-void/60 px-2 py-0.5 font-mono text-xs text-cyan">{{ s[0] }}</kbd></dt>
                <dd class="text-sm text-mist">{{ s[1] }}</dd>
              </div>
            }
          </dl>
        </div>
      </div>
    }
  `,
})
export class ShortcutsDialog {
  protected readonly I = ICONS;
  protected readonly shortcuts = SHORTCUTS;
  protected readonly open = ui.shortcutsOpen;
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  constructor() {
    let prev: HTMLElement | null = null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && this.close();
    effect(() => {
      if (this.open()) {
        prev = document.activeElement as HTMLElement | null;
        setTimeout(() => this.closeBtn()?.nativeElement.focus());
        window.addEventListener('keydown', onKey);
      } else {
        window.removeEventListener('keydown', onKey);
        prev?.focus?.();
        prev = null;
      }
    });
    inject(DestroyRef).onDestroy(() => window.removeEventListener('keydown', onKey));
  }

  protected close() {
    ui.setShortcuts(false);
  }
}
