import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { PROJECTS, findProject } from '../../content/projects';
import { RevealDirective } from '../../core/motion/reveal.directive';
import { SeoService } from '../../core/seo/seo.service';
import { ProjectLinks } from '../../sections/projects/project-links';
import { ProjectCover } from '../../shared/project-cover/project-cover';
import { TechChip } from '../../shared/tech-chip/tech-chip';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-project-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RouterLink, RevealDirective, ProjectCover, ProjectLinks, TechChip],
  template: `
    @if (project(); as p) {
      <article [attr.data-accent]="p.accent" class="relative pt-32 pb-24 md:pt-40" aria-labelledby="project-title">
        <div
          class="blueprint pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute top-0 right-0 -z-10 size-[40rem] rounded-full blur-3xl"
          style="background: radial-gradient(circle, rgb(var(--accent-rgb) / 0.12), transparent 65%)"
          aria-hidden="true"
        ></div>

        <div class="container-x">
          <a
            routerLink="/"
            fragment="projects"
            class="group inline-flex items-center gap-2 text-sm text-fog transition-colors hover:text-paper"
          >
            <svg [lucideIcon]="ico.ArrowLeft" [size]="16" class="transition-transform group-hover:-translate-x-1"></svg>
            All work
          </a>

          <!-- Header -->
          <header appReveal class="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div class="lg:col-span-8">
              <p class="eyebrow" style="color: var(--accent)">{{ p.kicker }}</p>
              <h1 id="project-title" class="display mt-4 text-[clamp(3rem,8vw,6.5rem)] leading-[0.95]">{{ p.name }}</h1>
              <p class="mt-6 max-w-2xl font-display text-[clamp(1.2rem,2vw,1.55rem)] leading-snug text-paper/85">{{ p.summary }}</p>
            </div>
            <dl
              class="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 text-sm lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
            >
              <div>
                <dt class="eyebrow !text-[0.62rem]">Role</dt>
                <dd class="mt-1.5 text-paper">{{ p.role }}</dd>
              </div>
              <div>
                <dt class="eyebrow !text-[0.62rem]">Context</dt>
                <dd class="mt-1.5 text-paper">{{ p.context }}</dd>
              </div>
              @if (p.year) {
                <div>
                  <dt class="eyebrow !text-[0.62rem]">Year</dt>
                  <dd class="mt-1.5 text-paper">{{ p.year }}</dd>
                </div>
              }
              @if (p.highlight) {
                <div>
                  <dt class="eyebrow !text-[0.62rem]">Highlight</dt>
                  <dd class="mt-1.5 text-paper">{{ p.highlight }}</dd>
                </div>
              }
            </dl>
          </header>

          <div appReveal class="mt-8 flex flex-wrap items-center gap-2.5">
            <app-project-links [project]="p" [showMissingLive]="true" />
          </div>

          <!-- Cover -->
          <div appReveal class="mt-12 overflow-hidden rounded-[1.75rem] border border-line">
            <app-project-cover [project]="p" class="aspect-[4/3] sm:aspect-[16/8]" />
          </div>

          <!-- Problem / Solution -->
          <div class="mt-24 grid gap-6 md:grid-cols-2">
            <section appReveal class="surface p-8 sm:p-10" aria-labelledby="problem-h">
              <p class="eyebrow mb-4">01 · Context</p>
              <h2 id="problem-h" class="display text-3xl">The problem</h2>
              <p class="mt-5 text-[1.05rem] leading-relaxed text-mist">{{ p.problem }}</p>
            </section>
            <section appReveal [revealDelay]="0.08" class="surface p-8 sm:p-10" aria-labelledby="solution-h">
              <p class="eyebrow mb-4" style="color: var(--accent)">02 · Approach</p>
              <h2 id="solution-h" class="display text-3xl">The solution</h2>
              <p class="mt-5 text-[1.05rem] leading-relaxed text-mist">{{ p.solution }}</p>
            </section>
          </div>

          <!-- Features + Contributions -->
          <div class="mt-24 grid gap-14 lg:grid-cols-12">
            <section class="lg:col-span-7" aria-labelledby="features-h">
              <h2 id="features-h" class="eyebrow mb-8">Key features</h2>
              <ol appReveal stagger class="grid gap-3 sm:grid-cols-2">
                @for (f of p.features; track f; let i = $index) {
                  <li data-reveal class="flex gap-4 rounded-2xl border border-line bg-ink-900/60 p-5">
                    <span class="font-mono text-xs" style="color: var(--accent)">{{ (i + 1).toString().padStart(2, '0') }}</span>
                    <span class="text-paper/90">{{ f }}</span>
                  </li>
                }
              </ol>
            </section>
            <section class="lg:col-span-5" aria-labelledby="contrib-h">
              <h2 id="contrib-h" class="eyebrow mb-8">My contributions</h2>
              <ul appReveal stagger class="space-y-4">
                @for (c of p.contributions; track c) {
                  <li data-reveal class="flex gap-3 leading-relaxed text-mist">
                    <svg [lucideIcon]="ico.Check" [size]="18" class="mt-1 shrink-0" style="color: var(--accent)"></svg>
                    {{ c }}
                  </li>
                }
              </ul>
            </section>
          </div>

          <!-- Architecture -->
          @if (p.architecture.length) {
            <section class="mt-24" aria-labelledby="arch-h">
              <div class="mb-10 flex flex-wrap items-end justify-between gap-4">
                <h2 id="arch-h" class="display text-[clamp(2rem,4vw,3rem)]">Architecture</h2>
                <p class="font-mono text-xs text-fog">request flow · top → bottom</p>
              </div>
              <ol appReveal stagger class="mx-auto max-w-3xl">
                @for (layer of p.architecture; track layer.name; let last = $last; let i = $index) {
                  <li data-reveal>
                    <div class="surface flex items-center gap-5 p-5 sm:p-6">
                      <span
                        class="grid size-11 shrink-0 place-items-center rounded-xl border font-mono text-sm"
                        style="border-color: rgb(var(--accent-rgb) / 0.4); color: var(--accent); background: rgb(var(--accent-rgb) / 0.08)"
                        >L{{ i + 1 }}</span
                      >
                      <div class="min-w-0">
                        <h3 class="font-semibold tracking-tight">{{ layer.name }}</h3>
                        <p class="mt-1 text-sm text-fog">{{ layer.detail }}</p>
                      </div>
                    </div>
                    @if (!last) {
                      <div class="flex h-10 items-center justify-center text-fog/60" aria-hidden="true">
                        <svg [lucideIcon]="ico.ArrowDown" [size]="18"></svg>
                      </div>
                    }
                  </li>
                }
              </ol>
            </section>
          }

          <!-- Challenges & decisions -->
          <section class="mt-24" aria-labelledby="decisions-h">
            <h2 id="decisions-h" class="display mb-10 text-[clamp(2rem,4vw,3rem)]">Challenges &amp; decisions</h2>
            @if (p.decisions.length) {
              <div appReveal stagger class="grid gap-4 md:grid-cols-2">
                @for (d of p.decisions; track d.title) {
                  <div data-reveal class="surface p-7">
                    <h3 class="text-lg font-semibold">{{ d.title }}</h3>
                    <p class="mt-3 leading-relaxed text-fog">{{ d.body }}</p>
                  </div>
                }
              </div>
            } @else {
              <div appReveal class="flex items-start gap-4 rounded-2xl border border-dashed border-white/15 p-7 text-fog">
                <svg [lucideIcon]="ico.NotebookPen" [size]="22" class="mt-0.5 shrink-0" style="color: var(--accent)"></svg>
                <p class="leading-relaxed">
                  A write-up of the key technical challenges and design decisions behind {{ p.name }} is in progress. In the meantime, I’m
                  happy to walk you through it. <a [href]="'mailto:' + email" class="link-underline text-paper">Get in touch</a>.
                </p>
              </div>
            }
          </section>

          <!-- Screenshots -->
          <section class="mt-24" aria-labelledby="shots-h">
            <h2 id="shots-h" class="display mb-10 text-[clamp(2rem,4vw,3rem)]">Screenshots</h2>
            @if (p.screenshots.length) {
              <div appReveal stagger class="grid gap-5 md:grid-cols-2">
                @for (s of p.screenshots; track s.src) {
                  <figure data-reveal class="overflow-hidden rounded-2xl border border-line bg-ink-900">
                    <img [src]="s.src" [alt]="s.alt" loading="lazy" decoding="async" class="w-full" />
                    @if (s.caption) {
                      <figcaption class="px-5 py-4 text-sm text-fog">{{ s.caption }}</figcaption>
                    }
                  </figure>
                }
              </div>
            } @else {
              <div appReveal class="flex items-start gap-4 rounded-2xl border border-dashed border-white/15 p-7 text-fog">
                <svg [lucideIcon]="ico.Image" [size]="22" class="mt-0.5 shrink-0" style="color: var(--accent)"></svg>
                <p class="leading-relaxed">Screenshots for {{ p.name }} are coming soon.</p>
              </div>
            }
          </section>

          <!-- Stack -->
          <section class="mt-24" aria-labelledby="stack-h">
            <h2 id="stack-h" class="eyebrow mb-6">Tech stack</h2>
            <ul class="flex flex-wrap gap-2.5">
              @for (t of p.stack; track t.name) {
                <li><app-tech-chip [tech]="t" /></li>
              }
            </ul>
          </section>

          <!-- Prev / next -->
          <nav class="mt-28 grid gap-4 border-t border-line pt-10 sm:grid-cols-2" aria-label="More projects">
            <a [routerLink]="['/projects', prev().slug]" class="group surface p-6 transition hover:border-white/20">
              <span class="eyebrow flex items-center gap-2"><svg [lucideIcon]="ico.ArrowLeft" [size]="14"></svg> Previous</span>
              <span class="display mt-3 block text-2xl transition-colors group-hover:text-brass">{{ prev().name }}</span>
            </a>
            <a [routerLink]="['/projects', next().slug]" class="group surface p-6 text-right transition hover:border-white/20">
              <span class="eyebrow flex items-center justify-end gap-2">Next <svg [lucideIcon]="ico.ArrowRight" [size]="14"></svg></span>
              <span class="display mt-3 block text-2xl transition-colors group-hover:text-brass">{{ next().name }}</span>
            </a>
          </nav>
        </div>
      </article>
    } @else {
      <section class="container-x flex min-h-[80svh] flex-col items-start justify-center pt-32 pb-24" aria-labelledby="nf-title">
        <p class="eyebrow text-coral">404 · Not found</p>
        <h1 id="nf-title" class="display mt-4 text-5xl">This project doesn’t exist (yet).</h1>
        <a routerLink="/" fragment="projects" class="btn btn-primary mt-10">
          <svg [lucideIcon]="ico.ArrowLeft" [size]="18"></svg> Back to all work
        </a>
      </section>
    }
  `,
})
export default class ProjectDetailPage {
  protected readonly ico = ICONS;
  /** Bound from the `:slug` route param (withComponentInputBinding). */
  readonly slug = input.required<string>();

  protected readonly email = PROFILE.email;
  protected readonly project = computed(() => findProject(this.slug()));
  private readonly index = computed(() => PROJECTS.findIndex((p) => p.slug === this.slug()));
  protected readonly prev = computed(() => PROJECTS[(this.index() - 1 + PROJECTS.length) % PROJECTS.length]);
  protected readonly next = computed(() => PROJECTS[(this.index() + 1) % PROJECTS.length]);

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const p = this.project();
      seo.update(
        p
          ? {
              title: `${p.name} · Case study · ${PROFILE.fullName}`,
              description: p.summary,
              path: `/projects/${p.slug}`,
              image: p.thumbnail ?? undefined,
            }
          : { title: `Project not found · ${PROFILE.fullName}`, description: PROFILE.tagline, path: '/' },
      );
    });
  }
}
