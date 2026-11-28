import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HERO_API_RESPONSE } from '../../content/profile';

type JsonValue = string | readonly string[];
interface Line {
  readonly key: string;
  readonly value: JsonValue;
  readonly last: boolean;
}

/**
 * The hero's signature visual: a request travelling Client → API → Service → Data
 * and the JSON "response" describing Mariem. Purely decorative; the same facts
 * are in the readable hero copy, so it is hidden from assistive tech.
 */
@Component({
  selector: 'app-hero-api-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="glass overflow-hidden rounded-2xl !bg-ink-900/90 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]">
      <div class="flex items-center justify-between gap-3 border-b border-white/8 px-4 py-3 font-mono text-[0.7rem]">
        <span class="truncate text-mist"><span class="text-tide">GET</span> {{ path }}</span>
        <span class="shrink-0 rounded-md bg-tide/15 px-2 py-0.5 text-tide">200 OK</span>
      </div>

      <pre
        class="overflow-hidden px-4 py-4 font-mono text-[0.72rem] leading-[1.7] text-mist sm:text-[0.75rem]"
      ><code><span data-line style="--n: 0" class="block text-fog">{{ '{' }}</span>@for (line of lines; track line.key; let n = $index) {<span data-line [style.--n]="n + 1" class="block pl-8 -indent-4 whitespace-pre-wrap"><span class="text-sky">"{{ line.key }}"</span><span class="text-fog">: </span>@if (isArray(line.value)) {<span class="text-fog">[</span>@for (v of line.value; track v; let lastV = $last) {<span class="text-brass-soft">"{{ v }}"</span>@if (!lastV) {<span class="text-fog">, </span>}}<span class="text-fog">]</span>} @else {<span class="text-brass-soft">"{{ line.value }}"</span>}@if (!line.last) {<span class="text-fog">,</span>}</span>}<span data-line [style.--n]="lines.length + 1" class="block text-fog">{{ '}' }}</span></code></pre>

      <!-- Request pipeline -->
      <div class="border-t border-white/8 px-4 py-3.5">
        <div class="relative flex items-center justify-between">
          <span class="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-white/5 via-white/15 to-white/5"></span>
          <span
            class="packet absolute top-1/2 left-3 size-1.5 -translate-y-1/2 rounded-full bg-brass shadow-[0_0_12px_2px_rgb(232_184_109/0.6)]"
          ></span>
          @for (step of pipeline; track step) {
            <span class="relative rounded-md border border-white/10 bg-ink-900 px-2 py-1 font-mono text-[0.62rem] text-fog">{{
              step
            }}</span>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    [data-line] {
      animation: line-in 0.5s ease-out both;
      animation-delay: calc(1.1s + var(--n, 0) * 110ms);
    }
    @keyframes line-in {
      from {
        opacity: 0;
        transform: translateX(-8px);
      }
    }
    .packet {
      animation: travel 3.2s cubic-bezier(0.65, 0, 0.35, 1) infinite;
    }
    @keyframes travel {
      0% {
        left: 0.75rem;
        opacity: 0;
      }
      10% {
        opacity: 1;
      }
      90% {
        opacity: 1;
      }
      100% {
        left: calc(100% - 0.75rem);
        opacity: 0;
      }
    }
  `,
})
export class HeroApiCard {
  protected readonly path = HERO_API_RESPONSE.endpoint.replace(/^GET\s+/, '');
  protected readonly pipeline = HERO_API_RESPONSE.pipeline;
  protected readonly lines: readonly Line[] = Object.entries(HERO_API_RESPONSE.body).map(([key, value], i, arr) => ({
    key,
    value: value as JsonValue,
    last: i === arr.length - 1,
  }));

  protected isArray(v: JsonValue): v is readonly string[] {
    return Array.isArray(v);
  }
}
