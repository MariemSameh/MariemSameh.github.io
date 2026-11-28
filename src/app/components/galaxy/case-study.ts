import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { PROJECTS } from '../../content/projects';
import { sound } from '../../lib/audio';
import { reducedMotion } from '../../lib/media';
import { getLenis } from '../../lib/scroll';
import { ui } from '../../lib/store';
import { GithubIcon } from '../shared/brand-icons';
import { ICONS, Icon } from '../shared/icon';
import { Motif } from './motif';

/**
 * Full-screen case study with a cinematic portal transition. Deep-linkable via
 * `#case/<slug>`; Esc, the close button and the browser back button all close it.
 */
@Component({
  selector: 'app-case-study',
  imports: [Icon, GithubIcon, Motif],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (project(); as p) {
      <div role="dialog" aria-modal="true" aria-labelledby="case-title" class="fixed inset-0 z-[100] bg-void" [class]="reduced() ? '' : 'anim-portal-in'" animate.leave="anim-portal-out">
        <div class="pointer-events-none fixed inset-x-0 top-0 z-10 flex justify-between p-4 sm:p-6">
          <span class="glass pointer-events-auto rounded-full px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-mist uppercase">Project Galaxy · {{ p.name }}</span>
          <button #closeBtn type="button" (click)="close()" aria-label="Close case study" class="glass pointer-events-auto grid h-11 w-11 place-items-center rounded-full hover:border-cyan/60" data-cursor="Close">
            <app-icon [icon]="I.X" [size]="18" />
          </button>
        </div>

        <div #scroller class="thin-scrollbar h-full overflow-y-auto overscroll-contain" data-lenis-prevent>
          @for (q of [p]; track q.slug) {
            <div class="anim-rise [animation-delay:350ms]" [style.--accent]="q.theme.accent">
              <header class="relative overflow-hidden border-b border-white/8">
                <div aria-hidden="true" class="absolute -top-40 right-[-10%] h-[34rem] w-[34rem] rounded-full blur-[120px]" [style.background]="'rgb(' + q.theme.glow + ' / .2)'"></div>
                <div aria-hidden="true" class="absolute top-6 right-4 h-64 w-64 opacity-60 sm:right-16 sm:h-80 sm:w-80"><app-motif [theme]="q.theme" [reduced]="reduced()" /></div>
                <div class="relative mx-auto max-w-6xl px-5 pt-24 pb-14 sm:px-10">
                  <p class="font-mono text-[11px] tracking-[0.25em] uppercase" [style.color]="q.theme.accent">Case study {{ q.index }} · {{ q.category }} · {{ q.period }}</p>
                  <h2 id="case-title" class="mt-4 max-w-3xl font-display text-[clamp(2.4rem,7vw,5rem)] leading-[0.98] font-semibold tracking-tight">{{ q.name }}</h2>
                  @if (q.nativeName) {
                    <p lang="ar" dir="rtl" class="mt-3 text-xl text-mist">{{ q.nativeName }}</p>
                  }
                  <p class="mt-6 max-w-2xl text-lg leading-relaxed text-ink/90">{{ q.summary }}</p>
                  <div class="mt-8 flex flex-wrap gap-3">
                    @if (q.liveUrl) {
                      <a [href]="q.liveUrl" target="_blank" rel="noopener noreferrer" class="btn !text-void" [style.background]="'linear-gradient(110deg, ' + q.theme.accent + ', ' + q.theme.accent2 + ')'" style="border: 0">Open the live app <app-icon [icon]="I.ArrowUpRight" [size]="15" /></a>
                    }
                    @if (q.repoUrl) {
                      <a [href]="q.repoUrl" target="_blank" rel="noopener noreferrer" class="btn"><app-github-icon [size]="15" /> {{ q.frontendRepoUrl ? 'API repository' : 'Repository' }} <app-icon [icon]="I.ExternalLink" [size]="13" /></a>
                      @if (q.frontendRepoUrl) {
                        <a [href]="q.frontendRepoUrl" target="_blank" rel="noopener noreferrer" class="btn"><app-github-icon [size]="15" /> Frontend repository <app-icon [icon]="I.ExternalLink" [size]="13" /></a>
                      }
                    } @else if (q.repoNote) {
                      <span class="chip !py-2 !text-[11px]"><app-icon [icon]="I.Lock" [size]="12" /> {{ q.repoNote }}</span>
                    }
                  </div>
                  <dl class="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
                    <div class="rounded-2xl border border-white/8 bg-void/40 p-4">
                      <dt class="font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Role</dt>
                      <dd class="mt-1 text-sm font-semibold">{{ q.role }}</dd>
                    </div>
                    @for (f of q.facts.slice(0, 3); track f.label) {
                      <div class="rounded-2xl border border-white/8 bg-void/40 p-4">
                        <dt class="sr-only">{{ f.label }}</dt>
                        <dd><span class="block font-display text-2xl font-semibold" [style.color]="q.theme.accent">{{ f.value }}</span><span class="mt-1 block text-xs text-mist">{{ f.label }}</span></dd>
                      </div>
                    }
                  </dl>
                  @if (q.team) {
                    <p class="mt-4 text-xs text-mist">{{ q.team }}</p>
                  }
                </div>
              </header>

              <div class="mx-auto max-w-6xl space-y-20 px-5 py-16 sm:px-10">
                <section class="grid gap-6 md:grid-cols-2" aria-label="Problem and solution">
                  <div class="rounded-3xl border border-white/8 bg-void/40 p-6 sm:p-8">
                    <h3 class="font-mono text-[11px] tracking-[0.25em] text-mist uppercase">The problem</h3>
                    <p class="mt-4 leading-relaxed text-ink/90">{{ q.problem }}</p>
                  </div>
                  <div class="rounded-3xl border p-6 sm:p-8" [style.border-color]="q.theme.accent + '44'" [style.background]="'linear-gradient(160deg, rgb(' + q.theme.glow + ' / .08), transparent)'">
                    <h3 class="font-mono text-[11px] tracking-[0.25em] uppercase" [style.color]="q.theme.accent">The solution</h3>
                    <p class="mt-4 leading-relaxed text-ink/90">{{ q.solution }}</p>
                  </div>
                </section>

                @if (q.gallery.length) {
                  <section aria-labelledby="cs-gallery">
                    <h3 id="cs-gallery" class="font-display text-2xl font-semibold">Real screens</h3>
                    @if (q.sourceNote) {
                      <p class="mt-2 text-sm text-mist">{{ q.sourceNote }}</p>
                    }
                    <ul class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      @for (g of q.gallery; track g.src; let gi = $index) {
                        <li [class]="g.kind === 'diagram' ? 'sm:col-span-2 lg:col-span-3' : ''">
                          <button type="button" (click)="lightbox.set(gi)" class="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-deep text-left transition hover:border-[color:var(--accent)]" data-cursor="View">
                            <img
                              [src]="g.src"
                              [alt]="g.alt"
                              [width]="g.width"
                              [height]="g.height"
                              loading="lazy"
                              decoding="async"
                              class="block w-full transition duration-700 group-hover:scale-[1.03]"
                              [class]="g.kind === 'mobile' ? 'aspect-[16/10] bg-void/60 object-contain py-2' : g.kind === 'diagram' ? 'bg-white object-contain' : 'aspect-[16/10] object-cover object-top'"
                            />
                            <span class="block px-4 py-3 text-xs text-mist">{{ g.caption }}</span>
                          </button>
                        </li>
                      }
                    </ul>
                  </section>
                }

                <section class="grid gap-12 md:grid-cols-2">
                  <div>
                    <h3 class="font-display text-2xl font-semibold">Key features</h3>
                    <ul class="mt-6 space-y-3">
                      @for (f of q.features; track f) {
                        <li class="flex gap-3 leading-relaxed text-ink/90"><span class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" [style.background]="q.theme.accent" aria-hidden="true"></span>{{ f }}</li>
                      }
                    </ul>
                  </div>
                  <div>
                    <h3 class="font-display text-2xl font-semibold">My contribution</h3>
                    <ol class="mt-6 space-y-3">
                      @for (c of q.contributions; track c; let ci = $index) {
                        <li class="flex gap-3 leading-relaxed text-ink/90"><span class="font-mono text-xs" [style.color]="q.theme.accent">{{ (ci + 1).toString().padStart(2, '0') }}</span>{{ c }}</li>
                      }
                    </ol>
                  </div>
                </section>

                <section aria-labelledby="cs-arch">
                  <h3 id="cs-arch" class="font-display text-2xl font-semibold">Technical architecture</h3>
                  <ol class="mt-6 space-y-2">
                    @for (layer of q.architecture; track layer.name; let li = $index) {
                      <li class="relative grid gap-3 rounded-2xl border border-white/8 bg-void/40 p-4 sm:grid-cols-[14rem_1fr] sm:items-center" [style.margin-left]="li * 0.75 + 'rem'">
                        <span class="flex items-center gap-3">
                          <span class="grid h-7 w-7 place-items-center rounded-lg font-mono text-[11px] text-void" [style.background]="li % 2 ? q.theme.accent2 : q.theme.accent">{{ li + 1 }}</span>
                          <span class="font-semibold">{{ layer.name }}</span>
                        </span>
                        <ul class="flex flex-wrap gap-1.5">
                          @for (it of layer.items; track it) {
                            <li class="chip !text-[11px]">{{ it }}</li>
                          }
                        </ul>
                      </li>
                    }
                  </ol>
                </section>

                <section aria-labelledby="cs-decisions">
                  <h3 id="cs-decisions" class="font-display text-2xl font-semibold">Engineering decisions</h3>
                  <div class="mt-6 grid gap-4 md:grid-cols-2">
                    @for (dc of q.decisions; track dc.title) {
                      <article class="rounded-3xl border border-white/8 bg-void/40 p-6">
                        <h4 class="font-semibold" [style.color]="q.theme.accent">{{ dc.title }}</h4>
                        <p class="mt-3 text-sm leading-relaxed text-mist">{{ dc.body }}</p>
                      </article>
                    }
                  </div>
                </section>

                <section aria-label="Technologies">
                  <h3 class="font-mono text-[11px] tracking-[0.25em] text-mist uppercase">Stack</h3>
                  <ul class="mt-4 flex flex-wrap gap-2">
                    @for (s of q.stack; track s) {
                      <li class="chip !text-[12px] !text-ink/90">{{ s }}</li>
                    }
                  </ul>
                </section>

                <button type="button" (click)="next()" class="group flex w-full items-center justify-between gap-6 rounded-3xl border border-white/10 p-6 text-left transition hover:border-[color:var(--accent)] sm:p-8" data-cursor="Next">
                  <span>
                    <span class="block font-mono text-[11px] tracking-[0.25em] text-mist uppercase">Next world</span>
                    <span class="mt-2 block font-display text-2xl font-semibold sm:text-3xl">{{ nextProject().name }}</span>
                  </span>
                  <app-icon [icon]="I.ArrowRight" [size]="28" class="transition-transform group-hover:translate-x-2" />
                </button>
              </div>
            </div>
          }
        </div>

        @if (lightbox() !== null) {
          @let g = p.gallery[lightbox()!]!;
          <div class="fixed inset-0 z-[120] flex flex-col bg-void/95 p-4 backdrop-blur-xl sm:p-8" role="dialog" aria-modal="true" [attr.aria-label]="g.caption" animate.enter="anim-fade-in" animate.leave="anim-fade-out">
            <div class="flex items-center justify-between gap-4">
              <p class="text-sm text-mist">{{ lightbox()! + 1 }} / {{ p.gallery.length }} · {{ g.caption }}</p>
              <button #lbClose type="button" (click)="lightbox.set(null)" aria-label="Close image" class="grid h-10 w-10 place-items-center rounded-full border border-mist/20 hover:border-cyan/60"><app-icon [icon]="I.X" [size]="18" /></button>
            </div>
            <div class="relative flex min-h-0 flex-1 items-center justify-center py-4">
              <img [src]="g.src" [alt]="g.alt" [width]="g.width" [height]="g.height" class="max-h-full rounded-xl object-contain shadow-2xl" [class.bg-white]="g.kind === 'diagram'" [class.p-2]="g.kind === 'diagram'" />
            </div>
            @if (p.gallery.length > 1) {
              <div class="flex justify-center gap-3">
                <button type="button" class="btn !min-h-10" (click)="step(-1)" aria-label="Previous image"><app-icon [icon]="I.ArrowLeft" /></button>
                <button type="button" class="btn !min-h-10" (click)="step(1)" aria-label="Next image"><app-icon [icon]="I.ArrowRight" /></button>
              </div>
            }
          </div>
        }
      </div>
    }
  `,
})
export class CaseStudy {
  protected readonly I = ICONS;
  protected readonly reduced = reducedMotion();
  protected readonly project = computed(() => PROJECTS.find((p) => p.slug === ui.caseStudy()) ?? null);
  protected readonly nextProject = computed(() => {
    const i = PROJECTS.findIndex((p) => p.slug === this.project()?.slug);
    return PROJECTS[(i + 1) % PROJECTS.length]!;
  });
  protected readonly lightbox = signal<number | null>(null);
  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private readonly lbClose = viewChild<ElementRef<HTMLButtonElement>>('lbClose');
  private returnFocus: HTMLElement | null = null;

  constructor() {
    const destroy = inject(DestroyRef);

    // Deep link on load + back button.
    const fromHash = () => {
      const m = location.hash.match(/^#case\/([\w-]+)/);
      const s = m?.[1] ?? null;
      if (s !== ui.caseStudy()) ui.openCaseStudy(s && PROJECTS.some((p) => p.slug === s) ? s : null);
    };
    afterNextRender(() => fromHash());
    window.addEventListener('popstate', fromHash);
    destroy.onDestroy(() => window.removeEventListener('popstate', fromHash));

    // Lightbox keys first (capture phase), then the case study's Esc.
    const onKey = (e: KeyboardEvent) => {
      const p = this.project();
      if (!p) return;
      const lb = this.lightbox();
      if (lb !== null) {
        if (e.key === 'Escape') {
          e.stopImmediatePropagation();
          this.lightbox.set(null);
        } else if (e.key === 'ArrowRight') this.step(1);
        else if (e.key === 'ArrowLeft') this.step(-1);
        return;
      }
      if (e.key === 'Escape') this.close();
    };
    window.addEventListener('keydown', onKey, true);
    destroy.onDestroy(() => window.removeEventListener('keydown', onKey, true));

    effect(() => {
      const p = this.project();
      untracked(() => {
        if (p) {
          this.returnFocus ??= document.activeElement as HTMLElement | null;
          if (!location.hash.startsWith(`#case/${p.slug}`)) history.pushState({ case: p.slug }, '', `#case/${p.slug}`);
          document.documentElement.style.overflow = 'hidden';
          getLenis()?.stop();
          this.lightbox.set(null);
          setTimeout(() => {
            this.scroller()?.nativeElement.scrollTo({ top: 0 });
            this.closeBtn()?.nativeElement.focus({ preventScroll: true });
          });
        } else {
          document.documentElement.style.overflow = '';
          getLenis()?.start();
          const back = this.returnFocus;
          this.returnFocus = null;
          setTimeout(() => back?.focus?.({ preventScroll: true }), 50);
        }
      });
    });

    effect(() => {
      if (this.lightbox() !== null) setTimeout(() => this.lbClose()?.nativeElement.focus());
    });
  }

  protected close() {
    sound.close();
    ui.openCaseStudy(null);
    if (location.hash.startsWith('#case/')) history.replaceState(null, '', '#galaxy');
  }

  protected next() {
    sound.whoosh();
    const s = this.nextProject().slug;
    history.replaceState({ case: s }, '', `#case/${s}`);
    ui.openCaseStudy(s);
    this.scroller()?.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected step(dir: number) {
    const p = this.project();
    const lb = this.lightbox();
    if (!p || lb === null) return;
    this.lightbox.set((lb + dir + p.gallery.length) % p.gallery.length);
  }
}
