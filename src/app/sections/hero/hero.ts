import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { PROFILE } from '../../content/profile';
import { SKILL_LAYERS } from '../../content/skills';
import { ICONS } from '../../core/icons/icons';
import { MagneticDirective } from '../../core/motion/magnetic.directive';
import { MotionService } from '../../core/motion/motion.service';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SocialIcon } from '../../shared/social-icon/social-icon';

const COLS = 4;
const ROWS = 5;

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, SocialIcon, MagneticDirective],
  host: { class: 'block' },
  template: `
    <section #root id="top" aria-labelledby="hero-name" class="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 lg:pt-28">
      <!-- Light: cool glass glow (from the photo) + a warm ember ember low-left -->
      <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div class="absolute -top-40 right-[-10%] size-[60rem] rounded-full bg-[radial-gradient(circle,rgb(168_198_238/0.16),transparent_60%)]"></div>
        <div class="absolute bottom-[-30%] left-[-15%] size-[50rem] rounded-full bg-[radial-gradient(circle,rgb(242_100_61/0.09),transparent_60%)]"></div>
        <!-- Mullion lines echoing the glass facade -->
        <div class="container-x absolute inset-x-0 inset-y-0 grid grid-cols-4 lg:grid-cols-6">
          @for (c of mullions; track c) {
            <span class="border-l border-white/[0.04] last:border-r"></span>
          }
        </div>
      </div>

      <div class="container-x grid flex-1 items-end gap-0 pb-10 lg:grid-cols-12 lg:gap-8 lg:pb-14">
        <!-- Copy -->
        <div class="relative z-10 -mt-20 flex flex-col sm:-mt-28 lg:col-span-7 lg:mt-0 lg:pb-4">
          <p class="eyebrow h-fade flex flex-wrap items-center gap-x-4 gap-y-2 text-fog" style="--d: 0">
            <span class="inline-flex items-center gap-2 text-snow"><span class="size-1.5 rounded-full bg-ember"></span>{{ profile.title }}</span>
            <span>{{ profile.location }}</span>
          </p>

          <h1 id="hero-name" class="mt-6 text-snow" [attr.aria-label]="profile.fullName">
            <span #name class="display block text-[clamp(4.2rem,12.5vw,11.25rem)]" aria-hidden="true">
              @for (word of nameWords; track word.text; let w = $index) {
                <span class="block overflow-hidden pb-[0.06em]" [class]="w === 1 ? 'pl-[0.5em] lg:pl-[0.9em]' : ''">
                  @for (ch of word.chars; track $index) {
                    <span class="h-rise char" [class.display-i]="w === 1" [class.text-ember]="w === 1" [style.--d]="ch.delay">{{ ch.c }}</span>
                  }
                </span>
              }
            </span>
          </h1>

          <p class="mt-8 max-w-2xl font-display text-[clamp(1.6rem,2.8vw,2.5rem)] leading-[1.05] tracking-[-0.02em] text-snow">
            @for (line of profile.headline; track line.text; let i = $index) {
              <span class="block overflow-hidden pb-[0.08em]">
                <span class="h-rise" [class.display-i]="line.em" [class.text-glass]="line.em" [style.--d]="700 + i * 90">{{ line.text }}</span>
              </span>
            }
          </p>
          <p class="h-fade mt-6 max-w-xl text-[1.02rem] leading-relaxed text-mist" style="--d: 900">{{ profile.intro }}</p>

          <div class="h-fade mt-9 flex flex-wrap items-center gap-3" style="--d: 1000">
            <a appMagnetic href="/#work" class="btn btn-ember group" (click)="sections.go('work', $event)">
              <span>Explore my work</span>
              <svg [lucideIcon]="ico.ArrowDown" [size]="17" class="transition-transform duration-500 group-hover:translate-y-0.5"></svg>
            </a>
            <a appMagnetic [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-line text-snow">
              <svg [lucideIcon]="ico.Download" [size]="17"></svg><span>Download CV</span>
            </a>
            <span class="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true"></span>
            @for (s of profile.socials; track s.id) {
              <a
                appMagnetic
                [href]="s.url"
                target="_blank"
                rel="noopener noreferrer"
                class="grid size-12 place-items-center rounded-full border border-white/15 text-snow transition-colors hover:border-ember hover:text-ember"
                [attr.aria-label]="s.label + ' (opens in a new tab)'"
              >
                <app-social-icon [id]="s.id" />
              </a>
            }
          </div>
        </div>

        <!-- Portrait: glass panes clear to reveal the photo -->
        <div class="relative order-first lg:order-none lg:col-span-5">
          <figure class="relative ml-auto aspect-[4/5] w-[72%] max-w-[26rem] overflow-hidden rounded-[1.5rem] sm:w-[60%] lg:w-auto lg:max-w-[30rem] lg:max-h-[74svh] lg:rounded-[1.75rem]">
            <img
              #photo
              [src]="profile.photo.src"
              [srcset]="profile.photo.srcSmall + ' 640w, ' + profile.photo.src + ' 1100w'"
              sizes="(min-width: 1024px) 38vw, 92vw"
              [alt]="profile.photo.alt"
              width="1100"
              height="1375"
              fetchpriority="high"
              decoding="async"
              class="absolute inset-0 h-full w-full scale-[1.08] object-cover object-[50%_30%] will-change-transform"
            />
            <div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" aria-hidden="true"></div>
            <!-- Panes -->
            <div class="pointer-events-none absolute inset-0 grid grid-cols-4 grid-rows-5" aria-hidden="true">
              @for (p of panes; track p.i) {
                <span class="relative border-r border-b border-white/[0.07]">
                  <span class="h-pane absolute inset-0 bg-ink-800" [style.--d]="p.delay"></span>
                </span>
              }
            </div>
            <figcaption class="h-fade absolute right-4 bottom-4 left-4 hidden items-end lg:flex justify-between gap-4 text-snow" style="--d: 1300">
              <span class="font-mono text-[0.68rem] tracking-[0.14em] uppercase">
                <span class="block text-fog">Currently</span>
                STONE Middle East
              </span>
              <span class="font-mono text-[0.68rem] tracking-[0.14em] text-fog uppercase">N° 01</span>
            </figcaption>
          </figure>
        </div>
      </div>

      <!-- Stack marquee -->
      <div class="h-fade relative border-y border-line py-4" style="--d: 1200" aria-hidden="true">
        <div class="flex w-max animate-marquee">
          @for (rep of [0, 1]; track rep) {
            <div class="flex shrink-0 items-center">
              @for (s of marquee; track $index) {
                <span class="px-6 font-display text-2xl text-mist/80 italic sm:text-3xl">{{ s }}</span>
                <span class="text-ember">✳</span>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly sections = inject(SectionNavService);
  protected readonly mullions = [0, 1, 2, 3, 4, 5];

  protected readonly nameWords = [PROFILE.firstName, PROFILE.lastName].map((text, w) => ({
    text,
    chars: [...text].map((c, i) => ({ c, delay: 120 + w * 220 + i * 45 })),
  }));

  /** Panes clear diagonally, top-right first (where the light comes from). */
  protected readonly panes = Array.from({ length: COLS * ROWS }, (_, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return { i, delay: 200 + (COLS - 1 - col + row) * 70 };
  });

  protected readonly marquee = SKILL_LAYERS.flatMap((l) => l.skills).filter((s) =>
    ['ASP.NET Core', 'FastAPI', 'Angular', 'SQL Server', 'MongoDB', 'OpenAI API', 'Clean Architecture', 'TypeScript', 'C#', 'Python'].includes(s),
  );

  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly name = viewChild.required<ElementRef<HTMLElement>>('name');
  private readonly photo = viewChild.required<ElementRef<HTMLImageElement>>('photo');

  constructor() {
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!motion.finePointer() || motion.reducedMotion()) return;
      const root = this.root().nativeElement;
      const chars = Array.from(this.name().nativeElement.querySelectorAll<HTMLElement>('.char'));
      const photo = this.photo().nativeElement;
      let frame = 0;

      // Interactive type: letters near the pointer gain weight and softness.
      const onMove = (e: PointerEvent) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          for (const el of chars) {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const k = Math.max(0, 1 - d / 420);
            el.style.fontVariationSettings = `'wght' ${Math.round(380 + k * 420)}, 'SOFT' ${Math.round(30 + k * 70)}, 'WONK' ${k > 0.5 ? 1 : 0}`;
          }
          const rr = root.getBoundingClientRect();
          const px = (e.clientX - rr.left) / rr.width - 0.5;
          const py = (e.clientY - rr.top) / rr.height - 0.5;
          photo.style.transform = `scale(1.08) translate3d(${px * -14}px, ${py * -14}px, 0)`;
        });
      };
      const onLeave = () => {
        for (const el of chars) el.style.fontVariationSettings = '';
        photo.style.transform = '';
      };
      root.addEventListener('pointermove', onMove, { passive: true });
      root.addEventListener('pointerleave', onLeave, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        root.removeEventListener('pointermove', onMove);
        root.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}
