import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { API_ENDPOINTS } from '../../content/lab';
import { PROJECTS } from '../../content/projects';
import type { HttpMethod } from '../../content/types';
import { sound } from '../../lib/audio';
import { Copier } from '../os/apps';
import { ICONS, Icon } from '../shared/icon';

export const METHOD_COLORS: Record<HttpMethod, string> = { GET: '#55E6F2', POST: '#9565FF', PUT: '#4D8DFF', DELETE: '#FF7A90' };

function statusColor(s: number) {
  if (s < 300) return '#4ADE80';
  if (s < 400) return '#55E6F2';
  if (s < 500) return '#FBBF24';
  return '#FF7A90';
}

interface Token {
  t: string;
  cls: string;
}

/** Minimal, safe JSON/text highlighter: tokenizes into data (never injects HTML). */
function tokenize(text: string): Token[] {
  const out: Token[] = [];
  const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)|(\/\/.*$)/gm;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), cls: '' });
    if (m[1]) {
      out.push({ t: m[1], cls: m[2] ? 'text-[#8FB8FF]' : 'text-[#9CF0C4]' });
      if (m[2]) out.push({ t: m[2], cls: '' });
    } else if (m[3]) out.push({ t: m[3], cls: 'text-violet' });
    else if (m[4]) out.push({ t: m[4], cls: 'text-[#F7C97E]' });
    else if (m[5]) out.push({ t: m[5], cls: 'text-dim italic' });
    last = re.lastIndex;
  }
  out.push({ t: text.slice(last), cls: '' });
  return out;
}

@Component({
  selector: 'app-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code class="block font-mono text-[12px] leading-relaxed whitespace-pre text-ink/85">@for (tk of tokens(); track $index) {<span [class]="tk.cls">{{ tk.t }}</span>}</code>`,
})
export class Code {
  readonly text = input.required<string>();
  protected readonly tokens = computed(() => tokenize(this.text()));
}

/** Real endpoints from the repositories, with request and response examples. */
@Component({
  selector: 'app-api-explorer',
  imports: [Icon, Code],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 lg:grid-cols-[19rem_1fr]">
      <nav aria-label="Endpoints" class="thin-scrollbar max-h-[34rem] space-y-5 overflow-y-auto pr-1 max-lg:max-h-none max-lg:overflow-visible" data-lenis-prevent>
        @for (p of groups; track p.slug) {
          <div>
            <p class="mb-2 font-mono text-[10px] tracking-[0.22em] uppercase" [style.color]="p.theme.accent">{{ p.name }}</p>
            <ul class="space-y-1">
              @for (e of endpointsOf(p.slug); track e.id) {
                <li>
                  <button
                    type="button"
                    (click)="pick(e.id)"
                    [attr.aria-current]="e.id === id() ? 'true' : null"
                    class="flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition"
                    [class]="e.id === id() ? 'border-cyan/40 bg-cyan/5' : 'border-transparent hover:bg-white/5'"
                  >
                    <span class="w-12 shrink-0 font-mono text-[10px] font-bold" [style.color]="methodColor(e.method)">{{ e.method }}</span>
                    <span class="min-w-0 truncate font-mono text-[11.5px] text-ink/90">{{ e.path }}</span>
                  </button>
                </li>
              }
            </ul>
          </div>
        }
      </nav>

      @for (e of [ep()]; track e.id) {
        <div class="anim-rise min-w-0 space-y-4">
          <div class="glass rounded-2xl p-4 sm:p-5">
            <div class="flex flex-wrap items-center gap-3">
              <span class="rounded-lg px-2.5 py-1 font-mono text-xs font-bold text-void" [style.background]="methodColor(e.method)">{{ e.method }}</span>
              <code class="min-w-0 font-mono text-sm break-all text-ink">{{ e.path }}</code>
              <span class="chip ml-auto"><app-icon [icon]="I.Lock" [size]="11" /> {{ e.access }}</span>
            </div>
            <p class="mt-3 text-sm leading-relaxed text-mist">{{ e.summary }}</p>
          </div>

          <div class="grid gap-4 xl:grid-cols-2">
            <section class="min-w-0 overflow-hidden rounded-2xl border border-mist/10 bg-[#060912]/80" aria-label="Request">
              <header class="flex items-center justify-between border-b border-mist/10 px-4 py-2.5">
                <span class="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Request</span>
                <button type="button" (click)="copier.copy(curl())" class="chip hover:text-ink" aria-label="Copy as curl"><app-icon [icon]="copier.copied() === curl() ? I.Check : I.Copy" [size]="11" /> curl</button>
              </header>
              <div class="thin-scrollbar overflow-x-auto p-4" data-lenis-prevent>
                @if (e.request?.query) {
                  <p class="mb-3 font-mono text-[12px] break-all text-ink/80"><span class="text-dim">query </span>{{ e.request?.query }}</p>
                }
                @for (h of e.request?.headers ?? []; track h) {
                  <p class="font-mono text-[12px] text-ink/80"><span class="text-[#8FB8FF]">{{ h.split(':')[0] }}</span>:{{ h.slice(h.indexOf(':') + 1) }}</p>
                }
                @if (e.request?.contentType) {
                  <p class="font-mono text-[12px] text-ink/80"><span class="text-[#8FB8FF]">Content-Type</span>: {{ e.request?.contentType }}</p>
                }
                @if (e.request?.body) {
                  <div class="mt-3"><app-code [text]="e.request!.body!" /></div>
                }
                @if (!e.request?.body && !e.request?.query && !e.request?.headers) {
                  <p class="font-mono text-xs text-dim">No body.</p>
                }
              </div>
            </section>

            <section class="min-w-0 overflow-hidden rounded-2xl border border-mist/10 bg-[#060912]/80" aria-label="Response">
              <header class="flex flex-wrap items-center gap-1.5 border-b border-mist/10 px-3 py-2">
                <span class="mr-1 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Response</span>
                @for (r of e.responses; track $index; let i = $index) {
                  <button
                    type="button"
                    (click)="resIdx.set(i)"
                    [attr.aria-pressed]="i === resIdx()"
                    class="rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition"
                    [class]="i === resIdx() ? 'bg-white/10' : 'opacity-60 hover:opacity-100'"
                    [style.color]="statusColor(r.status)"
                  >
                    {{ r.status }}
                  </button>
                }
              </header>
              <div class="thin-scrollbar overflow-x-auto p-4" data-lenis-prevent>
                <p class="mb-3 font-mono text-[12px]"><span [style.color]="statusColor(res().status)">HTTP {{ res().status }} {{ res().label }}</span></p>
                <app-code [text]="res().body" />
              </div>
            </section>
          </div>
          @if (e.note) {
            <p class="flex gap-2 text-xs leading-relaxed text-dim"><app-icon [icon]="I.Info" [size]="14" class="mt-0.5 text-mist" />{{ e.note }}</p>
          }
        </div>
      }
    </div>
  `,
})
export class ApiExplorer {
  protected readonly I = ICONS;
  protected readonly copier = new Copier();
  protected readonly groups = PROJECTS.filter((p) => API_ENDPOINTS.some((e) => e.projectSlug === p.slug));
  protected readonly id = signal(API_ENDPOINTS[0]!.id);
  protected readonly resIdx = signal(0);
  protected readonly ep = computed(() => API_ENDPOINTS.find((e) => e.id === this.id())!);
  protected readonly res = computed(() => this.ep().responses[this.resIdx()] ?? this.ep().responses[0]!);
  protected readonly curl = computed(() => {
    const ep = this.ep();
    const headers = (ep.request?.headers ?? []).map((h) => ` \\\n  -H "${h}"`).join('');
    const ct = ep.request?.contentType && ep.request.contentType !== 'multipart/form-data' ? ` \\\n  -H "Content-Type: ${ep.request.contentType}"` : '';
    return `curl -X ${ep.method} "https://<host>${ep.path}${ep.request?.query ?? ''}"${headers}${ct}`;
  });
  protected readonly statusColor = statusColor;

  protected endpointsOf(slug: string) {
    return API_ENDPOINTS.filter((e) => e.projectSlug === slug);
  }

  protected methodColor(m: HttpMethod) {
    return METHOD_COLORS[m];
  }

  protected pick(id: string) {
    sound.click();
    this.id.set(id);
    this.resIdx.set(0);
  }
}
