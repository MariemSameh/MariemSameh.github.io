import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { MotionService } from '../../core/motion/motion.service';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { HeroApiCard } from './hero-api-card';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, SocialIcon, HeroApiCard],
  host: { class: 'block' },
  template: `
    <section
      #root
      id="top"
      aria-labelledby="hero-title"
      class="hero relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20 lg:pt-32"
    >
      <!-- Backdrop: blueprint grid with a pointer-following glow -->
      <div
        class="blueprint grain pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,black,transparent)]"
        aria-hidden="true"
      ></div>
      <div class="hero-glow pointer-events-none absolute inset-0 -z-10" aria-hidden="true"></div>

      <div class="container-x grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <!-- Copy -->
        <div class="lg:col-span-7">
          <p style="--i: 0" class="intro eyebrow mb-8 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span
              class="inline-flex items-center gap-2 rounded-full border border-tide/30 bg-tide/10 px-3 py-1 text-tide normal-case tracking-normal"
            >
              <span class="size-1.5 animate-pulse-dot rounded-full bg-tide"></span>
              {{ profile.title }}
            </span>
            <span class="inline-flex items-center gap-1.5 normal-case tracking-normal">
              <svg [lucideIcon]="ico.MapPin" [size]="13"></svg>{{ profile.location }}
            </span>
          </p>

          <h1 id="hero-title" class="display text-[clamp(3rem,9vw,7.25rem)] leading-[0.92]">
            <span style="--i: 1" class="intro block">Hi, I’m</span>
            <span style="--i: 2" class="intro block">
              <em class="display-italic text-brass">Mariem</em><span class="text-brass">.</span>
            </span>
          </h1>

          <p style="--i: 3" class="intro mt-8 max-w-2xl font-display text-[clamp(1.35rem,2.4vw,1.85rem)] leading-snug text-paper/90">
            {{ profile.heroStatement }}
          </p>
          <p style="--i: 4" class="intro mt-5 max-w-xl text-[1.05rem] leading-relaxed text-fog">
            {{ profile.heroSupport }}
          </p>

          <div style="--i: 5" class="intro mt-10 flex flex-wrap items-center gap-3">
            <a href="/#projects" class="btn btn-primary group" (click)="sections.go('projects', $event)">
              Explore My Work
              <svg [lucideIcon]="ico.ArrowRight" [size]="18" class="transition-transform duration-300 group-hover:translate-x-1"></svg>
            </a>
            <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-ghost">
              <svg [lucideIcon]="ico.Download" [size]="18"></svg>
              Download My CV
            </a>
          </div>

          <ul style="--i: 6" class="intro mt-10 flex items-center gap-3" aria-label="Social profiles">
            @for (s of profile.socials; track s.id) {
              <li>
                <a
                  [href]="s.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group inline-flex items-center gap-2.5 rounded-full border border-white/10 py-2 pr-4 pl-2 text-sm text-fog transition duration-300 hover:border-white/25 hover:text-paper"
                >
                  <span
                    class="grid size-8 place-items-center rounded-full bg-white/5 text-mist transition-colors group-hover:bg-brass group-hover:text-ink-950"
                  >
                    <app-social-icon [id]="s.id" [size]="15" />
                  </span>
                  {{ s.label }}
                  <span class="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            }
          </ul>
        </div>

        <!-- Visual -->
        <div class="relative mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none lg:pl-6">
          <div style="--i: 5; --rise: 48px" class="intro relative mx-auto aspect-[4/5] w-[78%] sm:w-[70%] lg:w-[80%]">
            <!-- Orbiting badge -->
            <svg viewBox="0 0 200 200" class="absolute -top-10 -right-12 z-20 size-32 animate-orbit text-fog sm:size-36" aria-hidden="true">
              <defs><path id="orbit-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
              <text class="fill-current font-mono text-[11.5px] tracking-[0.32em] uppercase">
                <textPath href="#orbit-path">Backend · APIs · Full-stack · Problem solver ·</textPath>
              </text>
            </svg>
            <span class="absolute -top-10 -right-12 z-20 grid size-32 place-items-center sm:size-36" aria-hidden="true">
              <span class="grid size-11 place-items-center rounded-full bg-brass font-mono text-sm font-semibold text-ink-950"
                >&lt;/&gt;</span
              >
            </span>

            <!-- Arched portrait -->
            <div class="arch relative h-full w-full overflow-hidden rounded-t-full rounded-b-[2rem] p-px">
              <div class="relative h-full w-full overflow-hidden rounded-t-full rounded-b-[calc(2rem-1px)] bg-ink-850">
                @if (profile.photo) {
                  <img
                    [src]="profile.photo"
                    [alt]="profile.photoAlt"
                    width="900"
                    height="1125"
                    fetchpriority="high"
                    class="h-full w-full object-cover"
                  />
                } @else {
                  <div class="blueprint absolute inset-0 opacity-80" aria-hidden="true"></div>
                  <div
                    class="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgb(232_184_109/0.22),transparent_60%)]"
                    aria-hidden="true"
                  ></div>
                  <div role="img" [attr.aria-label]="profile.photoAlt" class="absolute inset-0 grid place-items-center">
                    <span class="display display-italic text-[clamp(6rem,14vw,9.5rem)] leading-none text-brass/90">MS</span>
                  </div>
                }
                <div
                  class="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/70 to-transparent"
                  aria-hidden="true"
                ></div>
              </div>
            </div>
          </div>

          <!-- Signature visual: the request journey -->
          <app-hero-api-card
            style="--i: 9; --rise: 48px"
            class="intro relative z-30 -mt-24 block sm:-mt-28 lg:absolute lg:-bottom-10 lg:-left-16 lg:mt-0 lg:w-[23rem]"
          />
        </div>
      </div>

      <a
        href="/#about"
        (click)="sections.go('about', $event)"
        class="group absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-fog transition-colors hover:text-paper md:flex"
      >
        <span class="eyebrow !text-[0.65rem]">Scroll</span>
        <span class="grid size-9 place-items-center rounded-full border border-white/10 transition group-hover:border-brass/50">
          <svg [lucideIcon]="ico.ArrowDown" [size]="15" class="transition-transform group-hover:translate-y-0.5"></svg>
        </span>
      </a>
    </section>
  `,
  styles: `
    .hero {
      --gx: 70%;
      --gy: 30%;
    }
    .hero-glow {
      background:
        radial-gradient(600px circle at var(--gx) var(--gy), rgb(232 184 109 / 0.09), transparent 60%),
        radial-gradient(900px circle at 10% 90%, rgb(111 202 185 / 0.06), transparent 60%),
        radial-gradient(1200px circle at 100% 0%, rgb(26 39 66 / 0.9), transparent 60%);
    }
    .arch {
      background: linear-gradient(160deg, rgb(232 184 109 / 0.7), rgb(255 255 255 / 0.08) 40%, rgb(111 202 185 / 0.45));
      box-shadow: 0 40px 80px -30px rgb(0 0 0 / 0.8);
    }
  `,
})
export class Hero {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly sections = inject(SectionNavService);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');

  constructor() {
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const el = this.root().nativeElement;

      // Pointer-following glow (fine pointers only)
      if (motion.finePointer()) {
        let frame = 0;
        const onMove = (e: PointerEvent) => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
            el.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
          });
        };
        el.addEventListener('pointermove', onMove, { passive: true });
        destroyRef.onDestroy(() => {
          el.removeEventListener('pointermove', onMove);
          cancelAnimationFrame(frame);
        });
      }
    });
  }
}
