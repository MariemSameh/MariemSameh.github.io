import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROJECTS } from '../../content/projects';
import { SKILL_LAYERS } from '../../content/skills';
import { PROFESSIONAL_PRODUCTS } from '../../content/work';
import { RevealDirective } from '../../core/motion/reveal.directive';

interface Usage {
  readonly name: string;
  readonly slug?: string;
  readonly stack: readonly string[];
}

/**
 * Interactive stack map: skills arranged as the layers of a system. Hovering or
 * selecting a skill lights up the projects and products that actually use it.
 */
@Component({
  selector: 'app-expertise',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, RouterLink],
  host: { class: 'relative z-10 block bg-ink-900' },
  template: `
    <section id="expertise" aria-labelledby="expertise-title" class="py-28 md:py-40">
      <div class="container-x">
        <div class="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="expertise-title" appReveal="lines" class="display text-[clamp(3rem,9vw,8.5rem)] text-snow lg:col-span-8">
            The <em class="display-i text-glass">stack</em>
          </h2>
          <p appReveal class="max-w-sm text-mist lg:col-span-4 lg:justify-self-end">
            Organized the way a system is: interface on top, data underneath. Hover or tap a skill to see where I have used it.
          </p>
        </div>

        <div class="mt-16 grid gap-10 lg:grid-cols-12">
          <!-- Layers -->
          <ol class="lg:col-span-8" (mouseleave)="active.set(null)">
            @for (layer of layers; track layer.id; let i = $index) {
              <li appReveal [revealDelay]="i * 0.05" class="grid gap-4 border-t border-line py-7 last:border-b md:grid-cols-[13rem_1fr] md:gap-8">
                <div>
                  <p class="font-mono text-[0.68rem] tracking-[0.14em] text-fog uppercase">L{{ i + 1 }} · {{ layer.caption }}</p>
                  <h3 class="display mt-2 text-[1.9rem] text-snow">{{ layer.name }}</h3>
                </div>
                <ul class="flex flex-wrap content-start gap-2">
                  @for (s of layer.skills; track s) {
                    <li>
                      <button
                        type="button"
                        class="rounded-full border px-4 py-2 text-[0.9rem] transition-all duration-300"
                        [class]="
                          active() === s ? 'border-ember bg-ember text-night' : 'border-white/20 text-snow hover:border-snow'
                        "
                        [attr.aria-pressed]="active() === s"
                        (mouseenter)="active.set(s)"
                        (focus)="active.set(s)"
                        (click)="active.set(s)"
                      >
                        {{ s }}
                      </button>
                    </li>
                  }
                </ul>
              </li>
            }
          </ol>

          <!-- Where it's used -->
          <aside class="lg:col-span-4" aria-live="polite">
            <div class="rounded-3xl border border-line bg-night p-7 lg:sticky lg:top-28">
              <p class="font-mono text-[0.68rem] tracking-[0.14em] text-fog uppercase">Used in</p>
              <p class="display mt-3 min-h-[2.4em] text-[2.1rem] leading-tight text-snow">
                {{ active() ?? 'Pick a skill' }}
              </p>
              <ul class="mt-6 space-y-2">
                @for (u of usages; track u.name) {
                  <li
                    class="flex items-center justify-between rounded-xl px-4 py-3 transition-all duration-500"
                    [class]="matches(u) ? 'bg-ember/12 text-snow' : active() ? 'text-fog/40' : 'text-mist'"
                  >
                    @if (u.slug) {
                      <a [routerLink]="['/projects', u.slug]" class="link-u">{{ u.name }}</a>
                    } @else {
                      <span>{{ u.name }}</span>
                    }
                    <span class="size-2 rounded-full transition-colors" [class]="matches(u) ? 'bg-ember' : 'bg-white/15'"></span>
                  </li>
                }
              </ul>
              <p class="mt-6 text-sm text-fog">
                @if (active()) {
                  @if (count()) { {{ count() }} of {{ usages.length }} projects & products. } @else { Part of my everyday toolkit across all of them. }
                } @else {
                  Personal projects and professional products, linked by the tools they use.
                }
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `,
})
export class Expertise {
  protected readonly layers = SKILL_LAYERS;
  protected readonly active = signal<string | null>(null);

  protected readonly usages: readonly Usage[] = [
    ...PROJECTS.map((p) => ({ name: p.name, slug: p.slug, stack: p.stack })),
    ...PROFESSIONAL_PRODUCTS.map((p) => ({ name: p.name, stack: p.stack })),
  ];


  protected readonly count = computed(() => {
    const a = this.active();
    return a ? this.usages.filter((u) => u.stack.includes(a)).length : 0;
  });


  protected matches(u: Usage): boolean {
    const a = this.active();
    return !!a && u.stack.includes(a);
  }

}
