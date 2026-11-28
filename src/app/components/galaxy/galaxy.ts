import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { scrollToId } from '../../lib/scroll';
import { GithubIcon } from '../shared/brand-icons';
import { ChapterHeading } from '../shared/chapter-heading';
import { ICONS, Icon } from '../shared/icon';
import { ProjectWorld } from './project-world';

/** Chapter 05 · Project Galaxy: an orbital map, three project worlds, then professional and training work. */
@Component({
  selector: 'app-galaxy',
  imports: [ChapterHeading, Icon, GithubIcon, ProjectWorld],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="galaxy" aria-labelledby="galaxy-title" class="relative pt-24 md:pt-32">
      <div class="container-x">
        <app-chapter-heading
          headingId="galaxy-title"
          number="05"
          kicker="Project Galaxy"
          [center]="true"
          lead="Each project is its own world with its own light. Travel to one, then open the full case study: the problem, the architecture, the decisions and real screens."
        >
          <ng-container title>Four worlds I built <span class="text-gradient">from the schema up.</span></ng-container>
        </app-chapter-heading>

        <nav aria-label="Project worlds" class="relative mx-auto mt-14 max-w-5xl">
          <div aria-hidden="true" class="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-mist/25 to-transparent"></div>
          <ol class="relative grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
            @for (p of projects; track p.slug; let i = $index) {
              <li class="flex justify-center">
                <button type="button" (click)="travel(p.slug)" (pointerenter)="hover()" class="group flex flex-col items-center gap-3 text-center" data-cursor="Travel">
                  <span class="relative grid h-20 w-20 place-items-center sm:h-28 sm:w-28">
                    <span aria-hidden="true" class="absolute inset-0 rounded-full border border-dashed opacity-40 transition group-hover:opacity-100" [style.border-color]="p.theme.accent" [style.animation]="reduced() ? null : 'spin-slow ' + (24 + i * 8) + 's linear infinite'">
                      <span class="absolute top-1/2 -left-1 h-2 w-2 rounded-full" [style.background]="p.theme.accent2"></span>
                    </span>
                    <span
                      aria-hidden="true"
                      class="h-11 w-11 rounded-full transition-transform duration-500 group-hover:scale-125 sm:h-14 sm:w-14"
                      [style.background]="'radial-gradient(circle at 30% 30%, #fff8, ' + p.theme.accent + ' 35%, ' + p.theme.accent2 + ' 75%, #070A13)'"
                      [style.box-shadow]="'0 0 40px -4px ' + p.theme.accent"
                    ></span>
                  </span>
                  <span>
                    <span class="block font-mono text-[10px] tracking-[0.2em] text-mist">{{ p.index }}</span>
                    <span class="block font-display text-xs font-semibold sm:text-sm">{{ p.name }}</span>
                  </span>
                </button>
              </li>
            }
          </ol>
        </nav>
      </div>

      @for (p of projects; track p.slug; let i = $index) {
        <app-project-world [project]="p" [reduced]="reduced()" [flip]="i % 2 === 1" />
      }

      <section aria-labelledby="missions-title" class="container-x py-20 md:py-28">
        <div class="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-start">
          <div data-reveal>
            <p class="eyebrow flex items-center gap-2"><app-icon [icon]="I.Building2" [size]="13" /> Professional missions</p>
            <h3 id="missions-title" class="mt-4 font-display text-[clamp(1.7rem,3.6vw,2.8rem)] leading-tight font-semibold">Production platforms at <span class="text-gradient">STONE Middle East</span></h3>
            <p class="mt-4 max-w-md leading-relaxed text-mist">Four products I work on as an employee since September 2025. Public information only: no internal screenshots or metrics.</p>
            <ul class="mt-8 space-y-2" role="tablist" aria-label="Professional products">
              @for (x of products; track x.name; let i = $index) {
                <li>
                  <button
                    type="button"
                    role="tab"
                    [attr.aria-selected]="open() === i"
                    (click)="pickProduct(i)"
                    class="flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition"
                    [class]="open() === i ? 'border-electric/50 bg-electric/8' : 'border-transparent hover:border-mist/15'"
                  >
                    <span class="h-2.5 w-2.5 rounded-full" [class]="open() === i ? 'bg-cyan shadow-[0_0_12px_#55E6F2]' : 'bg-mist/40'" aria-hidden="true"></span>
                    <span class="flex-1">
                      <span class="block font-semibold">{{ x.name }}</span>
                      <span class="block text-xs text-mist">{{ x.kind }}</span>
                    </span>
                  </button>
                </li>
              }
            </ul>
          </div>
          @for (prod of [product()]; track prod.name) {
            <article role="tabpanel" class="anim-rise glass glow-border holo-scan relative overflow-hidden rounded-[2rem] p-7 sm:p-10">
              <div aria-hidden="true" class="absolute -top-24 -right-24 h-64 w-64 rounded-full border border-cyan/15">
                <div class="absolute inset-8 rounded-full border border-violet/20"></div>
                <div class="absolute inset-16 rounded-full bg-electric/10 blur-xl"></div>
              </div>
              <p class="font-mono text-[10px] tracking-[0.25em] text-cyan uppercase">Mission · {{ prod.kind }}</p>
              <h4 class="mt-3 font-display text-3xl font-semibold">{{ prod.name }}</h4>
              <p class="mt-5 text-lg leading-relaxed text-ink/90">{{ prod.contribution }}</p>
              <ul class="mt-6 flex flex-wrap gap-1.5">
                @for (s of prod.stack; track s) {
                  <li class="chip">{{ s }}</li>
                }
              </ul>
              @if (prod.url) {
                <a [href]="prod.url" target="_blank" rel="noopener noreferrer" class="btn mt-8" data-cursor="Visit">Visit {{ prod.name }} <app-icon [icon]="I.ArrowUpRight" [size]="15" /></a>
              } @else {
                <p class="mt-8 text-xs text-dim">No public link available for this product.</p>
              }
            </article>
          }
        </div>

        <div class="mt-20" data-reveal>
          <p class="eyebrow">Training & team moons</p>
          <ul class="mt-6 grid gap-4 md:grid-cols-2">
            @for (s of side; track s.name) {
              <li class="group relative overflow-hidden rounded-[1.75rem] border border-mist/10 bg-deep/40 p-6 transition hover:border-violet/40">
                <span aria-hidden="true" class="absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-[radial-gradient(circle_at_30%_30%,#B79BFF,#4D8DFF_60%,transparent_70%)] opacity-30 transition-transform duration-700 group-hover:scale-125"></span>
                <p class="font-mono text-[10px] tracking-[0.2em] text-violet uppercase">{{ s.context }}</p>
                <h4 class="mt-2 font-display text-xl font-semibold">{{ s.name }}</h4>
                <p class="mt-2 text-sm leading-relaxed text-mist">{{ s.description }}</p>
                <ul class="mt-4 flex flex-wrap gap-1.5">
                  @for (t of s.stack; track t) {
                    <li class="chip !text-[10px]">{{ t }}</li>
                  }
                </ul>
                @if (s.repoUrl || s.liveUrl) {
                  <div class="relative mt-5 flex flex-wrap gap-2">
                    @if (s.liveUrl) {
                      <a [href]="s.liveUrl" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs">Live demo <app-icon [icon]="I.ExternalLink" [size]="12" /></a>
                    }
                    @if (s.repoUrl) {
                      <a [href]="s.repoUrl" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs"><app-github-icon [size]="13" /> Repository</a>
                    }
                  </div>
                }
              </li>
            }
          </ul>
        </div>
      </section>
    </section>
  `,
})
export class Galaxy {
  readonly reduced = input(false);
  protected readonly I = ICONS;
  protected readonly projects = PROJECTS;
  protected readonly products = PROFESSIONAL_PRODUCTS;
  protected readonly side = SIDE_PROJECTS;
  protected readonly open = signal(0);
  protected readonly product = computed(() => PROFESSIONAL_PRODUCTS[this.open()]!);

  protected travel(slug: string) {
    sound.whoosh();
    scrollToId(`world-${slug}`, { focus: false });
  }

  protected hover() {
    sound.hover();
  }

  protected pickProduct(i: number) {
    sound.click();
    this.open.set(i);
  }
}
