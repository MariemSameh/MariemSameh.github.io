import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, viewChild } from '@angular/core';
import type { Project } from '../../content/types';
import { sound } from '../../lib/audio';
import { ui } from '../../lib/store';
import { GithubIcon } from '../shared/brand-icons';
import { ICONS, Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { Motif } from './motif';

/**
 * One project rendered as its own world: emblem, holographic preview of real screenshots
 * (or the architecture when none exist), the problem, facts, stack and links.
 */
@Component({
  selector: 'app-project-world',
  imports: [Icon, GithubIcon, Magnetic, Motif],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let p = project();
    @let t = p.theme;
    <article [id]="'world-' + p.slug" [attr.aria-labelledby]="'world-' + p.slug + '-title'" class="relative scroll-mt-24 py-20 md:py-28" [style.--glow]="t.glow" [style.--accent]="t.accent">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div class="absolute top-1/2 h-[42rem] w-[42rem] -translate-y-1/2 rounded-full blur-[130px]" [class]="flip() ? '-right-40' : '-left-40'" [style.background]="'rgb(' + t.glow + ' / 0.13)'"></div>
        <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      </div>

      <div class="container-x grid items-center gap-12 lg:gap-16" [class]="flip() ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-[1.15fr_1fr]'">
        <div class="relative min-w-0" [class.lg:order-2]="flip()" data-reveal>
          <div aria-hidden="true" class="absolute -top-16 h-56 w-56 opacity-80 sm:h-72 sm:w-72" [style.left]="flip() ? null : '-2.5rem'" [style.right]="flip() ? '-2.5rem' : null">
            <app-motif [theme]="t" [reduced]="reduced()" />
          </div>
          <div class="relative pt-24 sm:pt-28 lg:pt-20">
            <div #holo class="relative [perspective:1600px]" style="--ry: -14deg; --rx: 6deg">
              <div class="relative transition-transform duration-700 ease-out-expo [transform:rotateY(var(--ry))_rotateX(var(--rx))] [transform-style:preserve-3d]">
                @if (desktop(); as d) {
                  <figure class="glow-border holo-scan relative overflow-hidden rounded-2xl bg-deep shadow-[0_50px_100px_-30px_rgb(var(--glow)/0.55)]">
                    <div class="flex h-7 items-center gap-1.5 border-b border-white/10 bg-void/80 px-3" aria-hidden="true">
                      <span class="h-2 w-2 rounded-full bg-[#ff5f57]"></span><span class="h-2 w-2 rounded-full bg-[#febc2e]"></span><span class="h-2 w-2 rounded-full bg-[#28c840]"></span>
                    </div>
                    <img [src]="d.src" [alt]="d.alt" [width]="d.width" [height]="d.height" loading="lazy" decoding="async" class="block aspect-[16/10] w-full object-cover object-top" />
                    <figcaption class="sr-only">{{ d.caption }}</figcaption>
                  </figure>
                } @else {
                  <div class="glow-border holo-scan relative overflow-hidden rounded-2xl bg-deep/80 p-5 sm:p-6" role="img" [attr.aria-label]="p.name + ' architecture: ' + archNames()">
                    <p class="mb-4 font-mono text-[10px] tracking-[0.25em] uppercase" [style.color]="t.accent">Architecture hologram · from source</p>
                    <div class="space-y-2.5">
                      @for (layer of p.architecture; track layer.name; let i = $index) {
                        <div class="rounded-xl border border-white/10 bg-void/50 p-3" [style.transform]="'translateZ(' + (p.architecture.length - i) * 10 + 'px)'">
                          <p class="text-sm font-semibold">{{ layer.name }}</p>
                          <p class="mt-1 truncate font-mono text-[10.5px] text-mist">{{ layer.items.join(' · ') }}</p>
                        </div>
                      }
                    </div>
                  </div>
                }
                @if (mobileShot(); as m) {
                  <figure class="absolute -right-4 -bottom-10 w-[28%] overflow-hidden rounded-[1.4rem] border-[3px] border-[#1b2540] bg-deep shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] [transform:translateZ(80px)] sm:-right-8">
                    <img [src]="m.src" [alt]="m.alt" [width]="m.width" [height]="m.height" loading="lazy" decoding="async" class="block aspect-[390/844] w-full object-cover object-top" />
                  </figure>
                }
              </div>
            </div>
          </div>
        </div>

        <div class="min-w-0" [class.lg:order-1]="flip()">
          <div data-reveal class="flex flex-wrap items-center gap-3">
            <span class="font-display text-5xl font-bold text-transparent [-webkit-text-stroke:1px_var(--accent)] sm:text-6xl">{{ p.index }}</span>
            <span class="font-mono text-[10px] tracking-[0.25em] uppercase" [style.color]="t.accent">{{ p.kicker }}</span>
            @if (!p.inCv) {
              <span class="chip !text-[10px]">New · not yet on my CV</span>
            }
          </div>
          <h3 [id]="'world-' + p.slug + '-title'" data-reveal class="mt-4 font-display text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] font-semibold tracking-tight">
            {{ p.name }}
            @if (p.nativeName) {
              <span lang="ar" dir="rtl" class="mt-2 block font-sans text-[0.45em] font-medium text-mist">{{ p.nativeName }}</span>
            }
          </h3>
          <p data-reveal class="mt-5 text-lg leading-relaxed text-ink/90">{{ p.tagline }}</p>
          <p data-reveal class="mt-4 leading-relaxed text-mist"><span class="font-semibold text-ink/80">The problem · </span>{{ problemLead() }}.</p>

          <dl data-reveal class="mt-7 grid grid-cols-2 gap-3">
            @for (f of p.facts.slice(0, 4); track f.label) {
              <div class="rounded-2xl border border-white/8 bg-void/40 p-3.5">
                <dt class="sr-only">{{ f.label }}</dt>
                <dd>
                  <span class="block font-display text-xl font-semibold" [style.color]="t.accent">{{ f.value }}</span>
                  <span class="mt-1 block text-xs leading-snug text-mist">{{ f.label }}</span>
                </dd>
              </div>
            }
          </dl>

          <ul data-reveal class="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
            @for (s of p.stack; track s) {
              <li class="chip !text-[11px]">{{ s }}</li>
            }
          </ul>

          <div data-reveal class="mt-8 flex flex-wrap items-center gap-3">
            <button appMagnetic type="button" (click)="open()" class="btn !text-void" [style.background]="'linear-gradient(110deg, ' + t.accent + ', ' + t.accent2 + ')'" style="border: 0" data-cursor="Explore">
              <app-icon [icon]="I.Maximize2" [size]="15" /> Open case study
            </button>
            @if (p.liveUrl) {
              <a [href]="p.liveUrl" target="_blank" rel="noopener noreferrer" class="btn" data-cursor="Visit">Live app <app-icon [icon]="I.ArrowUpRight" [size]="15" /></a>
            }
            @if (p.repoUrl) {
              <a [href]="p.repoUrl" target="_blank" rel="noopener noreferrer" class="btn" data-cursor="Code"><app-github-icon [size]="15" /> {{ p.frontendRepoUrl ? 'API repo' : 'Repository' }} <app-icon [icon]="I.ExternalLink" [size]="13" /></a>
              @if (p.frontendRepoUrl) {
                <a [href]="p.frontendRepoUrl" target="_blank" rel="noopener noreferrer" class="btn" data-cursor="Code"><app-github-icon [size]="15" /> Frontend repo <app-icon [icon]="I.ExternalLink" [size]="13" /></a>
              }
            } @else if (p.repoNote) {
              <span class="inline-flex items-center gap-2 text-xs text-mist"><app-icon [icon]="I.Lock" [size]="13" /> {{ p.repoNote }}</span>
            }
          </div>
        </div>
      </div>
    </article>
  `,
})
export class ProjectWorld {
  readonly project = input.required<Project>();
  readonly reduced = input(false);
  readonly flip = input(false);
  protected readonly I = ICONS;
  protected readonly desktop = computed(() => this.project().gallery.find((g) => g.kind === 'desktop') ?? null);
  protected readonly mobileShot = computed(() => this.project().gallery.find((g) => g.kind === 'mobile') ?? null);
  protected readonly archNames = computed(() => this.project().architecture.map((a) => a.name).join(', '));
  protected readonly problemLead = computed(() => this.project().problem.split('. ')[0]!.replace(/\.$/, ''));
  private readonly holo = viewChild.required<ElementRef<HTMLDivElement>>('holo');

  constructor() {
    let cleanup = () => {};
    afterNextRender(() => {
      if (this.reduced() || !matchMedia('(hover: hover)').matches) return;
      const el = this.holo().nativeElement;
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(-14 + x * 12).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(6 - y * 8).toFixed(2)}deg`);
      };
      const onLeave = () => {
        el.style.setProperty('--ry', '-14deg');
        el.style.setProperty('--rx', '6deg');
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanup = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    });
    inject(DestroyRef).onDestroy(() => cleanup());
  }

  protected open() {
    sound.open();
    ui.openCaseStudy(this.project().slug);
  }
}
