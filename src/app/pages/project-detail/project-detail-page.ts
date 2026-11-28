import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { PROJECTS, findProject } from '../../content/projects';
import { ICONS } from '../../core/icons/icons';
import { MagneticDirective } from '../../core/motion/magnetic.directive';
import { ParallaxDirective } from '../../core/motion/parallax.directive';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SeoService } from '../../core/seo/seo.service';
import { WajbahVisual } from '../../sections/work/visuals/wajbah-visual';
import { SocialIcon } from '../../shared/social-icon/social-icon';

@Component({
  selector: 'app-project-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LucideDynamicIcon, RevealDirective, ParallaxDirective, MagneticDirective, SocialIcon, WajbahVisual],
  template: `
    @if (project(); as p) {
      <article
        class="bg-[var(--bg)] text-[var(--ink)]"
        [style.--bg]="p.theme.bg"
        [style.--ink]="p.theme.ink"
        [style.--muted]="p.theme.muted"
        [style.--accent]="p.theme.accent"
        [style.--accent-rgb]="p.theme.accentRgb"
        aria-labelledby="cs-title"
      >
        <!-- Title -->
        <header class="container-x flex min-h-[88svh] flex-col justify-end pt-32 pb-14">
          <a routerLink="/" fragment="work" class="group mb-auto inline-flex w-fit items-center gap-2 font-mono text-[0.7rem] tracking-[0.16em] uppercase">
            <svg [lucideIcon]="ico.ArrowLeft" [size]="15" class="transition-transform duration-500 group-hover:-translate-x-1"></svg>
            All work
          </a>

          <p class="eyebrow h-fade mt-16 text-[var(--accent)]" style="--d: 0">{{ p.index }} — {{ p.kicker }}</p>
          <h1 id="cs-title" class="display mt-5 text-[clamp(3.6rem,13vw,12rem)]" [attr.aria-label]="p.name">
            @for (w of words(); track $index; let wi = $index) {
              <span class="mr-[0.22em] inline-block overflow-hidden pb-[0.06em] align-top last:mr-0" aria-hidden="true">
                <span class="h-rise" [style.--d]="100 + wi * 110">{{ w }}</span>
              </span>
            }
          </h1>
          <div class="mt-10 grid gap-10 lg:grid-cols-12">
            <p class="h-fade font-display text-[clamp(1.3rem,2.2vw,2rem)] leading-snug tracking-[-0.01em] lg:col-span-7" style="--d: 450">
              {{ p.tagline }}
            </p>
            <dl class="h-fade grid grid-cols-2 gap-x-6 gap-y-5 text-sm lg:col-span-5" style="--d: 550">
              <div>
                <dt class="font-mono text-[0.68rem] tracking-[0.14em] text-[var(--muted)] uppercase">Role</dt>
                <dd class="mt-1">{{ p.role }}</dd>
              </div>
              <div>
                <dt class="font-mono text-[0.68rem] tracking-[0.14em] text-[var(--muted)] uppercase">Type</dt>
                <dd class="mt-1">{{ p.category }}</dd>
              </div>
              <div>
                <dt class="font-mono text-[0.68rem] tracking-[0.14em] text-[var(--muted)] uppercase">Year</dt>
                <dd class="mt-1">{{ p.period }}</dd>
              </div>
              @if (p.team) {
                <div>
                  <dt class="font-mono text-[0.68rem] tracking-[0.14em] text-[var(--muted)] uppercase">Team</dt>
                  <dd class="mt-1">{{ p.team }}</dd>
                </div>
              }
            </dl>
          </div>
          <div class="h-fade mt-10 flex flex-wrap gap-3" style="--d: 650">
            @if (p.liveUrl) {
              <a appMagnetic [href]="p.liveUrl" target="_blank" rel="noopener noreferrer" class="btn bg-[var(--accent)] text-[var(--bg)]" [style.--fill]="p.theme.ink">
                <span>Open the live app</span><svg [lucideIcon]="ico.ExternalLink" [size]="16"></svg><span class="sr-only">(opens in a new tab)</span>
              </a>
            }
            @if (p.repoUrl) {
              <a appMagnetic [href]="p.repoUrl" target="_blank" rel="noopener noreferrer" class="btn btn-line" [style.--btn-hover-ink]="p.theme.bg">
                <app-social-icon id="github" [size]="16" /><span>Source on GitHub</span><span class="sr-only">(opens in a new tab)</span>
              </a>
            }
          </div>
        </header>

        <!-- Lead visual -->
        <div class="container-x">
          @if (lead(); as g) {
            <figure appReveal="clip" class="frame bg-white">
              <div class="frame-bar border-b border-black/5 text-[#1d232e]"><i></i><i></i><i></i></div>
              <div class="overflow-hidden">
                <img appParallax="4" [parallaxScale]="1.06" [src]="g.src" [alt]="g.alt" [width]="g.width" [height]="g.height" decoding="async" class="w-full" />
              </div>
            </figure>
            <p class="mt-3 font-mono text-[0.7rem] text-[var(--muted)]">{{ g.caption }}</p>
          } @else {
            <figure appReveal class="rounded-[2rem] border border-current/10 p-4 sm:p-10">
              <app-wajbah-visual />
            </figure>
          }
        </div>

        <!-- Facts -->
        <section class="container-x py-24 md:py-32" aria-label="Key facts">
          <dl appReveal="stagger" class="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-current/10 lg:grid-cols-4">
            @for (f of p.facts; track f.label) {
              <div data-reveal class="bg-[var(--bg)] p-6 sm:p-8">
                <dt class="sr-only">{{ f.label }}</dt>
                <dd>
                  <span class="display block text-[clamp(2.6rem,5vw,4.5rem)] text-[var(--accent)]">{{ f.value }}</span>
                  <span class="mt-2 block text-sm leading-snug text-[var(--muted)]" aria-hidden="true">{{ f.label }}</span>
                </dd>
              </div>
            }
          </dl>
        </section>

        <!-- Problem / solution -->
        <section class="container-x grid gap-14 pb-24 md:pb-32 lg:grid-cols-12" aria-label="Problem and approach">
          <div class="lg:col-span-5">
            <p class="eyebrow text-[var(--muted)]">The problem</p>
            <p appReveal="lines" class="display mt-5 text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.25]">{{ p.problem }}</p>
          </div>
          <div class="lg:col-span-6 lg:col-start-7">
            <p class="eyebrow text-[var(--accent)]">The approach</p>
            <p appReveal class="mt-5 text-[1.08rem] leading-[1.8] opacity-90">{{ p.solution }}</p>
            <p appReveal class="mt-6 text-[0.95rem] leading-relaxed text-[var(--muted)]">{{ p.summary }}</p>
          </div>
        </section>

        <!-- Gallery -->
        @if (rest().length) {
          <section class="container-x space-y-16 pb-24 md:space-y-24 md:pb-32" aria-label="Screenshots">
            @if (mobiles().length) {
              <div class="grid items-center gap-10 md:grid-cols-12">
                <div class="md:col-span-5">
                  <p class="eyebrow text-[var(--muted)]">Responsive</p>
                  <p appReveal="lines" class="display mt-4 text-[clamp(1.8rem,3vw,2.8rem)]">Designed for the phone in your hand, not just the desktop.</p>
                </div>
                <div class="flex justify-center gap-6 md:col-span-7">
                  @for (m of mobiles(); track m.src) {
                    <figure appReveal class="w-[min(16rem,60%)]">
                      <div class="phone"><img [src]="m.src" [alt]="m.alt" [width]="m.width" [height]="m.height" loading="lazy" decoding="async" /></div>
                      <figcaption class="mt-3 text-center font-mono text-[0.7rem] text-[var(--muted)]">{{ m.caption }}</figcaption>
                    </figure>
                  }
                </div>
              </div>
            }
            @for (g of desktops(); track g.src; let odd = $odd) {
              <figure class="grid gap-4 md:grid-cols-12 md:items-end">
                <div appReveal="clip" class="frame bg-white md:col-span-9" [class]="odd ? 'md:col-start-4' : ''">
                  <div class="frame-bar border-b border-black/5 text-[#1d232e]"><i></i><i></i><i></i></div>
                  <img [src]="g.src" [alt]="g.alt" [width]="g.width" [height]="g.height" loading="lazy" decoding="async" class="w-full" />
                </div>
                <figcaption class="font-mono text-[0.72rem] leading-relaxed text-[var(--muted)] md:col-span-3" [class]="odd ? 'md:row-start-1' : ''">
                  {{ g.caption }}
                </figcaption>
              </figure>
            }
            @for (g of diagrams(); track g.src) {
              <figure>
                <div appReveal="clip" class="overflow-hidden rounded-2xl bg-white p-4 sm:p-8">
                  <img [src]="g.src" [alt]="g.alt" [width]="g.width" [height]="g.height" loading="lazy" decoding="async" class="w-full" />
                </div>
                <figcaption class="mt-3 font-mono text-[0.72rem] text-[var(--muted)]">{{ g.caption }}</figcaption>
              </figure>
            }
          </section>
        }

        <!-- Architecture -->
        <section class="border-t border-current/10 py-24 md:py-32" aria-labelledby="arch-title">
          <div class="container-x grid gap-12 lg:grid-cols-12">
            <div class="lg:col-span-4">
              <p class="eyebrow text-[var(--muted)]">System</p>
              <h2 id="arch-title" appReveal="lines" class="display mt-4 text-[clamp(2.6rem,5vw,4.5rem)]">Architecture</h2>
              <p appReveal class="mt-5 max-w-sm leading-relaxed text-[var(--muted)]">From the interface down to storage, as implemented in the repository.</p>
            </div>
            <ol appReveal="stagger" class="relative lg:col-span-8">
              <span class="absolute top-6 bottom-6 left-[1.4rem] w-px bg-current/15" aria-hidden="true"></span>
              @for (layer of p.architecture; track layer.name; let i = $index) {
                <li data-reveal class="relative grid grid-cols-[2.8rem_1fr] gap-5 pb-8 last:pb-0">
                  <span
                    class="relative z-10 grid size-11 place-items-center rounded-full border font-mono text-xs"
                    style="border-color: rgb(var(--accent-rgb) / 0.5); background: var(--bg); color: var(--accent)"
                    >L{{ i + 1 }}</span
                  >
                  <div class="rounded-2xl border border-current/10 p-5 sm:p-6">
                    <h3 class="text-lg font-medium">{{ layer.name }}</h3>
                    <ul class="mt-3 flex flex-wrap gap-2">
                      @for (it of layer.items; track it) {
                        <li class="chip">{{ it }}</li>
                      }
                    </ul>
                  </div>
                </li>
              }
            </ol>
          </div>
        </section>

        <!-- Decisions -->
        <section class="border-t border-current/10 py-24 md:py-32" aria-labelledby="dec-title">
          <div class="container-x">
            <h2 id="dec-title" appReveal="lines" class="display text-[clamp(2.6rem,5vw,4.5rem)]">
              Engineering <em class="display-i text-[var(--accent)]">decisions</em>
            </h2>
            <ol appReveal="stagger" class="mt-14 grid gap-px overflow-hidden rounded-3xl bg-current/10 md:grid-cols-2">
              @for (d of p.decisions; track d.title; let i = $index) {
                <li data-reveal class="bg-[var(--bg)] p-7 sm:p-10">
                  <span class="font-mono text-xs text-[var(--accent)]">0{{ i + 1 }}</span>
                  <h3 class="display mt-3 text-[1.7rem] leading-tight">{{ d.title }}</h3>
                  <p class="mt-3 leading-relaxed text-[var(--muted)]">{{ d.body }}</p>
                </li>
              }
            </ol>
          </div>
        </section>

        <!-- Contributions & features -->
        <section class="border-t border-current/10 py-24 md:py-32" aria-label="Contributions and features">
          <div class="container-x grid gap-16 lg:grid-cols-2">
            <div>
              <h2 appReveal="lines" class="display text-[clamp(2.2rem,3.6vw,3.4rem)]">What I built</h2>
              <ul appReveal="stagger" class="mt-8 space-y-4">
                @for (c of p.contributions; track c) {
                  <li data-reveal class="flex gap-4 border-b border-current/10 pb-4 leading-relaxed">
                    <svg [lucideIcon]="ico.Check" [size]="18" class="mt-1 shrink-0 text-[var(--accent)]"></svg>{{ c }}
                  </li>
                }
              </ul>
            </div>
            <div>
              <h2 appReveal="lines" class="display text-[clamp(2.2rem,3.6vw,3.4rem)]">What it does</h2>
              <ul appReveal="stagger" class="mt-8 space-y-4">
                @for (f of p.features; track f) {
                  <li data-reveal class="border-b border-current/10 pb-4 leading-relaxed text-[var(--muted)]">{{ f }}</li>
                }
              </ul>
            </div>
          </div>
          <div class="container-x mt-16">
            <p class="eyebrow text-[var(--muted)]">Stack</p>
            <ul class="mt-4 flex flex-wrap gap-2">
              @for (s of p.stack; track s) {
                <li class="chip">{{ s }}</li>
              }
            </ul>
            @if (p.sourceNote) {
              <p class="mt-8 font-mono text-[0.7rem] text-[var(--muted)]">{{ p.sourceNote }}</p>
            }
          </div>
        </section>

        <!-- Next -->
        <a
          [routerLink]="['/projects', next().slug]"
          data-cursor="Next"
          class="group block overflow-hidden rounded-t-[2rem] md:rounded-t-[2.5rem]"
          [style.background]="next().theme.bg"
          [style.color]="next().theme.ink"
        >
          <div class="container-x py-24 md:py-36">
            <p class="eyebrow flex items-center gap-3" [style.color]="next().theme.accent">
              Next project <svg [lucideIcon]="ico.ArrowRight" [size]="15" class="transition-transform duration-500 group-hover:translate-x-2"></svg>
            </p>
            <p class="display mt-6 text-[clamp(3.4rem,11vw,10rem)] transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4">
              {{ next().name }}
            </p>
            <p class="mt-4 max-w-xl opacity-70">{{ next().tagline }}</p>
          </div>
        </a>
      </article>
    } @else {
      <section class="container-x flex min-h-[90svh] flex-col justify-center pt-32 pb-24" aria-labelledby="nf-title">
        <p class="eyebrow text-ember">404</p>
        <h1 id="nf-title" class="display mt-4 text-[clamp(3rem,8vw,7rem)] text-snow">This project doesn’t exist.</h1>
        <a routerLink="/" fragment="work" class="btn btn-ember mt-10 w-fit"><svg [lucideIcon]="ico.ArrowLeft" [size]="17"></svg><span>Back to the work</span></a>
      </section>
    }
  `,
})
export default class ProjectDetailPage {
  /** Bound from the `:slug` route param (withComponentInputBinding). */
  readonly slug = input.required<string>();

  protected readonly ico = ICONS;
  protected readonly project = computed(() => findProject(this.slug()));
  protected readonly words = computed(() => this.project()?.name.split(' ') ?? []);
  private readonly index = computed(() => PROJECTS.findIndex((p) => p.slug === this.slug()));
  protected readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);

  protected readonly lead = computed(() => this.project()?.gallery.find((g) => g.kind === 'desktop'));
  protected readonly rest = computed(() => {
    const p = this.project();
    const lead = this.lead();
    return p ? p.gallery.filter((g) => g !== lead) : [];
  });
  protected readonly mobiles = computed(() => this.rest().filter((g) => g.kind === 'mobile'));
  protected readonly desktops = computed(() => this.rest().filter((g) => g.kind === 'desktop'));
  protected readonly diagrams = computed(() => this.rest().filter((g) => g.kind === 'diagram'));

  constructor() {
    const seo = inject(SeoService);
    const doc = inject(DOCUMENT);

    effect(() => {
      const p = this.project();
      // Match the page canvas (overscroll, behind rounded corners) to the project theme.
      doc.body.style.backgroundColor = p?.theme.bg ?? '';
      doc.documentElement.style.colorScheme = p?.theme.tone ?? '';
      seo.update(
        p
          ? { title: `${p.name}: case study · ${PROFILE.fullName}`, description: p.summary, path: `/projects/${p.slug}` }
          : { title: `Not found · ${PROFILE.fullName}`, description: PROFILE.tagline, path: '/' },
      );
    });

    inject(DestroyRef).onDestroy(() => {
      doc.body.style.backgroundColor = '';
      doc.documentElement.style.colorScheme = '';
    });
  }
}
