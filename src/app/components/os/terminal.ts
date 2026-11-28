import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, effect, input, output, signal, viewChild } from '@angular/core';
import { CHAPTERS } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { sound } from '../../lib/audio';
import { APP_NAMES, COMMANDS, COMMAND_NAMES, FILES, type Block, type Seg } from './terminal-commands';

interface Line {
  id: number;
  kind: 'input' | 'output' | 'error' | 'system';
  input?: string;
  blocks: Block[];
}

const BANNER: Block[] = [
  {
    kind: 'text',
    segs: [{ t: 'Mariem OS', c: 'i' }, { t: ' v1.0 · type ', c: 'd' }, { t: 'help', c: 'k' }, { t: ' to list commands, ', c: 'd' }, { t: 'whoami', c: 'k' }, { t: ' to start.', c: 'd' }],
  },
];

const TONE: Record<string, string> = { k: 'text-cyan', v: 'text-violet', d: 'text-mist', e: 'text-[#ff8a8a]', g: 'text-[#E7C77A]', i: 'text-ink' };

/** A real command line over the portfolio's own data: history, Tab completion, easter eggs. */
@Component({
  selector: 'app-terminal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    <div class="flex h-full min-h-[16rem] flex-col bg-[#060912]/80 font-mono text-[12.5px] leading-relaxed" (click)="focus()">
      <div #log class="thin-scrollbar flex-1 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Terminal output" data-lenis-prevent>
        @for (l of lines(); track l.id) {
          <div class="mb-1.5 break-words whitespace-pre-wrap" [class]="l.kind === 'error' ? 'text-[#ff8a8a]' : l.kind === 'system' ? 'text-mist' : 'text-ink/90'">
            @if (l.kind === 'input') {
              <span class="text-cyan">mariem&#64;frontier</span><span class="text-mist">:~$</span> <span class="text-ink">{{ l.input }}</span>
            } @else {
              @for (b of l.blocks; track $index) {
                @switch (b.kind) {
                  @case ('text') {
                    <div>
                      @for (s of b.segs; track $index) {
                        <ng-container *ngTemplateOutlet="seg; context: { $implicit: s }" />
                      }
                    </div>
                  }
                  @case ('grid') {
                    <div class="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-0.5">
                      @for (r of b.rows; track $index) {
                        <div>@for (s of r[0]; track $index) {<ng-container *ngTemplateOutlet="seg; context: { $implicit: s }" />}</div>
                        <div>@for (s of r[1]; track $index) {<ng-container *ngTemplateOutlet="seg; context: { $implicit: s }" />}</div>
                      }
                    </div>
                  }
                  @case ('pre') {
                    <pre class="leading-tight whitespace-pre-wrap" [class]="b.c ? tone[b.c] : ''">{{ b.text }}</pre>
                  }
                  @case ('neofetch') {
                    <div class="flex flex-wrap gap-6">
                      <pre class="leading-tight text-cyan">{{ b.logo }}</pre>
                      <div>
                        <div><span class="text-cyan">mariem</span>&#64;<span class="text-cyan">frontier</span></div>
                        @for (r of b.rows; track r[0]) {
                          <div><span class="text-violet">{{ r[0] }}</span> {{ r[1] }}</div>
                        }
                      </div>
                    </div>
                  }
                }
              }
            }
          </div>
        }
        <label class="flex items-center gap-2">
          <span class="shrink-0"><span class="text-cyan">mariem&#64;frontier</span><span class="text-mist">:~$</span></span>
          <span class="sr-only">Terminal command</span>
          <input
            #input
            [value]="value()"
            (input)="value.set($any($event.target).value)"
            (keydown)="onKey($event)"
            class="min-w-0 flex-1 bg-transparent text-ink caret-cyan outline-none focus-visible:outline-none"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="send"
            aria-describedby="term-hint"
          />
        </label>
        <p id="term-hint" class="sr-only">Type help and press Enter to list commands.</p>
      </div>
      <div class="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-mist/10 p-2">
        @for (c of chips; track c) {
          <button type="button" class="chip shrink-0 hover:border-cyan/50 hover:text-ink" (click)="$event.stopPropagation(); chip(c)">{{ c }}</button>
        }
      </div>
    </div>

    <ng-template #seg let-s>
      @if (s.href) {
        <a [href]="s.href" [attr.target]="s.href.startsWith('http') ? '_blank' : null" rel="noopener noreferrer" class="text-cyan underline decoration-cyan/40 underline-offset-2 hover:decoration-cyan">{{ s.t }}</a>
      } @else {
        <span [class]="s.c ? tone[s.c] : ''">{{ s.t }}</span>
      }
    </ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class Terminal {
  readonly autoFocus = input(true);
  readonly exit = output<void>();
  protected readonly tone = TONE;
  protected readonly chips = ['help', 'whoami', 'projects', 'experience', 'skills', 'contact', 'cv'];
  protected readonly lines = signal<Line[]>([{ id: 0, kind: 'system', blocks: BANNER }]);
  protected readonly value = signal('');
  private readonly history: string[] = [];
  private cursor = -1;
  private nextId = 1;
  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly logEl = viewChild.required<ElementRef<HTMLDivElement>>('log');

  constructor() {
    afterNextRender(() => {
      if (this.autoFocus()) this.inputEl().nativeElement.focus({ preventScroll: true });
    });
    // Keep the newest output in view.
    effect(() => {
      this.lines();
      queueMicrotask(() => {
        const el = this.logEl().nativeElement;
        el.scrollTop = el.scrollHeight;
      });
    });
  }

  protected focus() {
    this.inputEl().nativeElement.focus({ preventScroll: true });
  }

  private push(kind: Line['kind'], blocks: Block[], inputText?: string) {
    this.lines.update((l) => [...l, { id: this.nextId++, kind, blocks, input: inputText }]);
  }

  private text(t: string, c?: Seg['c']): Block[] {
    return [{ kind: 'text', segs: [{ t, c }] }];
  }

  protected run(raw: string) {
    const input = raw.trim();
    this.push('input', [], input);
    if (!input) return;
    this.history.push(input);
    this.cursor = -1;
    const [name = '', ...args] = input.split(/\s+/);
    const lower = name.toLowerCase();
    if (lower === 'history') {
      this.push('output', [{ kind: 'pre', text: this.history.map((h, i) => `${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n') }]);
      return;
    }
    const cmd = COMMANDS[lower];
    if (!cmd) {
      sound.close();
      this.push('error', this.text(`command not found: ${name}. Type "help".`));
      return;
    }
    const result = cmd.run(args);
    if ('clear' in result) this.lines.set([]);
    else if ('exit' in result) this.exit.emit();
    else if ('error' in result) this.push('error', this.text(result.error));
    else if (result.length) this.push('output', result);
  }

  protected chip(c: string) {
    sound.click();
    this.run(c);
  }

  protected onKey(e: KeyboardEvent) {
    const value = this.value();
    if (e.key === 'Enter') {
      e.preventDefault();
      sound.click();
      this.run(value);
      this.value.set('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.history.length) return;
      this.cursor = this.cursor < 0 ? this.history.length - 1 : Math.max(0, this.cursor - 1);
      this.value.set(this.history[this.cursor] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.cursor < 0) return;
      const next = this.cursor + 1;
      if (next >= this.history.length) {
        this.cursor = -1;
        this.value.set('');
      } else {
        this.cursor = next;
        this.value.set(this.history[next] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      this.complete(value);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      this.lines.set([]);
    } else if (e.key.length === 1) {
      sound.key();
    }
  }

  private complete(value: string) {
    const [first = '', ...rest] = value.split(' ');
    const one = (list: string[], prefix: string, build: (m: string) => string) => {
      const m = list.filter((s) => s.startsWith(prefix));
      if (m.length === 1) this.value.set(build(m[0]!));
      return m;
    };
    if (rest.length === 0) {
      const m = one(COMMAND_NAMES.filter((n) => !COMMANDS[n]!.hidden), first, (x) => `${x} `);
      if (m.length > 1) this.push('system', this.text(m.join('   ')));
    } else if (first === 'project') one(PROJECTS.map((p) => p.slug), rest[0] ?? '', (x) => `project ${x}`);
    else if (first === 'open') one(Object.keys(APP_NAMES), rest[0] ?? '', (x) => `open ${x}`);
    else if (first === 'goto') one(CHAPTERS.map((c) => c.id), rest[0] ?? '', (x) => `goto ${x}`);
    else if (first === 'cat') one(Object.keys(FILES), rest[0] ?? '', (x) => `cat ${x}`);
  }
}

