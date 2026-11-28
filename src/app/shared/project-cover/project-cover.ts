import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import type { Project } from '../../content/models';

/**
 * Project visual. Shows the real thumbnail when provided; otherwise renders
 * generated cover art built from the project's own architecture layers, so
 * the placeholder still communicates something true about the project.
 */
@Component({
  selector: 'app-project-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon],
  host: { class: 'block' },
  template: `
    <div class="cover relative isolate h-full w-full overflow-hidden bg-ink-900" [attr.data-accent]="project().accent">
      @if (project().thumbnail; as src) {
        <img
          [src]="src"
          [alt]="'Screenshot of ' + project().name"
          loading="lazy"
          decoding="async"
          class="cover-zoom h-full w-full object-cover"
        />
      } @else {
        <div class="cover-zoom absolute inset-0" aria-hidden="true">
          <div class="blueprint absolute inset-0 opacity-70"></div>
          <div
            class="absolute -top-1/3 -right-1/4 size-[80%] rounded-full blur-3xl"
            style="background: radial-gradient(circle, rgb(var(--accent-rgb) / 0.32), transparent 65%)"
          ></div>
          <div
            class="absolute -bottom-1/2 -left-1/4 size-[70%] rounded-full blur-3xl"
            style="background: radial-gradient(circle, rgb(var(--accent-rgb) / 0.12), transparent 65%)"
          ></div>

          <svg
            [lucideIcon]="project().icon"
            [size]="260"
            [strokeWidth]="0.6"
            class="absolute -right-10 -bottom-12 opacity-[0.13]"
            style="color: var(--accent)"
          ></svg>

          <!-- Mini architecture window -->
          <div
            class="absolute top-1/2 left-[9%] w-[min(78%,24rem)] -translate-y-1/2 rounded-2xl border border-white/10 bg-ink-950/70 shadow-2xl backdrop-blur-sm"
          >
            <div class="flex items-center gap-1.5 border-b border-white/8 px-4 py-3">
              <span class="size-2 rounded-full bg-white/15"></span>
              <span class="size-2 rounded-full bg-white/15"></span>
              <span class="size-2 rounded-full" style="background: var(--accent)"></span>
              <span class="ml-3 truncate font-mono text-[0.65rem] tracking-wide text-fog">~/{{ project().slug }}/architecture</span>
            </div>
            <ol class="space-y-0 p-4">
              @for (layer of project().architecture; track layer.name; let last = $last; let i = $index) {
                <li class="relative flex items-center gap-3 py-1.5">
                  <span
                    class="relative z-10 grid size-5 shrink-0 place-items-center rounded-md border font-mono text-[0.55rem]"
                    style="border-color: rgb(var(--accent-rgb) / 0.5); color: var(--accent); background: rgb(var(--accent-rgb) / 0.08)"
                    >{{ i + 1 }}</span
                  >
                  @if (!last) {
                    <span class="absolute top-[calc(50%+0.6rem)] left-2.5 h-[calc(100%-0.6rem)] w-px bg-white/10"></span>
                  }
                  <span class="truncate text-[0.78rem] text-mist">{{ layer.name }}</span>
                </li>
              }
            </ol>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .cover-zoom {
      transition: transform 1.1s cubic-bezier(0.16, 1, 0.3, 1);
    }
    :host-context(.group:hover) .cover-zoom {
      transform: scale(1.035);
    }
  `,
})
export class ProjectCover {
  readonly project = input.required<Project>();
}
