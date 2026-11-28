import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input, viewChild } from '@angular/core';
import { PROFILE, TAGLINE } from '../../content/profile';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ICONS, Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';

const GRADIENT = ['#55E6F2', '#4D8DFF', '#9565FF'];

/** Interpolates the brand gradient for letter i of n (background-clip:text can't paint through transformed letters). */
function letterColor(i: number, n: number) {
  const t = n <= 1 ? 0 : i / (n - 1);
  const seg = t < 0.5 ? 0 : 1;
  const local = t < 0.5 ? t * 2 : (t - 0.5) * 2;
  const a = GRADIENT[seg]!;
  const b = GRADIENT[seg + 1]!;
  const mix = (k: number) => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - local) + parseInt(b.slice(k, k + 2), 16) * local);
  return `rgb(${mix(1)} ${mix(3)} ${mix(5)})`;
}

interface Letter {
  ch: string;
  delay: string;
  color: string | null;
}

const word = (text: string, offset: number, gradient: boolean): Letter[] =>
  [...text].map((ch, i) => ({ ch, delay: `${(offset + i) * 42}ms`, color: gradient ? letterColor(i, text.length) : null }));

/**
 * Chapter 01 · The Portal. Kinetic name, role, and a holographic portrait whose layers
 * react to the pointer in 3D.
 */
@Component({
  selector: 'app-hero',
  imports: [Icon, Magnetic],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="portal" aria-labelledby="portal-title" class="relative flex min-h-[100svh] items-center overflow-hidden pt-[var(--header-h)]">
      <div aria-hidden="true" class="pointer-events-none absolute -top-1/3 left-1/2 h-[140%] w-[60rem] -translate-x-1/2 rotate-[18deg] bg-[conic-gradient(from_180deg_at_50%_0%,transparent_45%,rgb(77_141_255/0.10)_50%,transparent_55%)] blur-2xl"></div>
      <div aria-hidden="true" class="pointer-events-none absolute right-[-10%] bottom-[-20%] h-[38rem] w-[38rem] rounded-full bg-violet/10 blur-[120px]"></div>

      <div class="container-x relative grid items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr] lg:gap-8">
        <div class="relative z-10 min-w-0">
          <p class="stage eyebrow mb-6 flex items-center gap-3" [class.is-on]="play()" style="--d: 100ms">
            <span class="h-px w-10 bg-gradient-to-r from-cyan to-transparent"></span>
            Chapter 01 · The Portal
          </p>

          <h1 id="portal-title" tabindex="-1" class="font-display text-[clamp(2.9rem,12.5vw,6.2rem)] leading-[0.9] font-bold tracking-[-0.03em] whitespace-nowrap sm:text-[clamp(3.4rem,8.6vw,7.4rem)] lg:text-[clamp(4rem,6.9vw,8rem)]">
            <span class="sr-only">{{ profile.fullName }}, {{ profile.title }}</span>
            @for (line of lines; track $index) {
              <span class="block overflow-hidden pb-[0.06em]" aria-hidden="true">
                @for (l of line; track $index) {
                  <span class="kinetic-letter inline-block" [class.is-on]="play()" [style.transition-delay]="l.delay" [style.color]="l.color" [style.text-shadow]="l.color ? '0 0 40px rgb(77 141 255 / .35)' : null">{{ l.ch }}</span>
                }
              </span>
            }
          </h1>

          <div class="stage mt-7 flex flex-wrap items-center gap-x-4 gap-y-2" [class.is-on]="play()" style="--d: 650ms">
            <span class="font-display text-[clamp(1rem,2.1vw,1.4rem)] font-medium">{{ profile.title }}</span>
            <span aria-hidden="true" class="h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_10px_#55E6F2]"></span>
            <span class="font-mono text-sm tracking-[0.14em] text-cyan uppercase">{{ profile.specialty }}</span>
          </div>

          <p class="stage mt-5 max-w-xl text-[1.05rem] leading-relaxed text-mist md:text-lg" [class.is-on]="play()" style="--d: 780ms">{{ profile.intro }}</p>
          <p class="stage mt-6 font-display text-sm tracking-[0.3em] text-ink/80 uppercase" [class.is-on]="play()" style="--d: 880ms">{{ tagline }}</p>

          <div class="stage mt-9 flex flex-wrap items-center gap-3" [class.is-on]="play()" style="--d: 980ms">
            <button appMagnetic type="button" class="btn btn-primary" data-cursor="Explore" (click)="explore()">Explore the universe <app-icon [icon]="I.ArrowDown" /></button>
            <button appMagnetic type="button" class="btn" data-cursor="Open" (click)="terminal()"><app-icon [icon]="I.TerminalSquare" /> Open terminal</button>
            <a appMagnetic [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn" data-cursor="Download" (click)="click()"><app-icon [icon]="I.Download" /> Download CV</a>
          </div>
        </div>

        <div class="stage relative mx-auto w-full max-w-[25rem] lg:max-w-[27rem]" [class.is-on]="play()" style="--d: 400ms">
          <div #frame class="relative [perspective:1200px]" style="--rx: 0deg; --ry: 0deg; --mx: 50%; --my: 40%">
            <div class="relative transition-transform duration-500 ease-out [transform:rotateX(var(--rx))_rotateY(var(--ry))] [transform-style:preserve-3d]">
              <div aria-hidden="true" class="absolute inset-[-12%] rounded-full border border-cyan/15 [transform:translateZ(-60px)]" [style.animation]="reduced() ? null : 'spin-slow 40s linear infinite'">
                <span class="absolute top-1/2 -left-1 h-2 w-2 rounded-full bg-cyan shadow-[0_0_14px_#55E6F2]"></span>
              </div>
              <div aria-hidden="true" class="absolute inset-[-4%] rounded-full border border-dashed border-violet/20 [transform:translateZ(-30px)]" [style.animation]="reduced() ? null : 'spin-slow 60s linear infinite reverse'">
                <span class="absolute -top-1 left-1/2 h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_12px_#9565FF]"></span>
              </div>

              <div class="glow-border holo-scan relative overflow-hidden rounded-[2rem] bg-deep shadow-[0_30px_70px_-30px_rgb(77_141_255/0.55)] [transform:translateZ(20px)]">
                <picture>
                  <source media="(max-width: 640px)" [srcset]="profile.photo.srcSmall" type="image/webp" />
                  <img [src]="profile.photo.src" [alt]="profile.photo.alt" width="1100" height="1375" fetchpriority="high" decoding="async" class="block aspect-[4/5] w-full object-cover" />
                </picture>
                <div aria-hidden="true" class="pointer-events-none absolute inset-0 mix-blend-screen" style="background: radial-gradient(circle at var(--mx) var(--my), rgb(85 230 242 / 0.22), transparent 45%)"></div>
                <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/10 to-transparent"></div>
                <div class="absolute inset-x-0 bottom-0 p-5">
                  <p class="font-mono text-[10px] tracking-[0.25em] text-cyan uppercase">Currently</p>
                  <p class="mt-1 font-display text-sm">{{ profile.currently }}</p>
                </div>
              </div>

              <div class="absolute top-[8%] -left-[8%] z-10 [transform:translateZ(70px)] max-sm:-left-2" aria-hidden="true">
                <div class="glass rounded-2xl px-3.5 py-2.5" [style.animation]="reduced() ? null : 'float 7s ease-in-out infinite'">
                  <p class="font-mono text-[9px] tracking-[0.2em] text-mist uppercase">Location</p>
                  <p class="text-sm font-semibold">{{ profile.location }}</p>
                </div>
              </div>
              <div class="absolute -right-[7%] bottom-[22%] z-10 [transform:translateZ(90px)] max-sm:-right-2" aria-hidden="true">
                <div class="glass rounded-2xl px-3.5 py-2.5" [style.animation]="reduced() ? null : 'float 8s ease-in-out 1s infinite'">
                  <p class="font-mono text-[9px] tracking-[0.2em] text-mist uppercase">Core stack</p>
                  <p class="text-sm font-semibold">ASP.NET Core · Angular · FastAPI</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        (click)="explore()"
        class="stage absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-mist uppercase hover:text-ink md:flex"
        [class.is-on]="play()"
        style="--d: 1300ms"
        aria-label="Scroll to chapter 02, the universe"
      >
        Scroll
        <span class="relative h-10 w-px overflow-hidden bg-mist/20">
          <span class="absolute inset-x-0 top-0 h-1/2 bg-cyan" [style.animation]="reduced() ? null : 'scan 2s ease-in-out infinite'"></span>
        </span>
      </button>
    </section>
  `,
})
export class Hero {
  readonly play = input(false);
  readonly reduced = input(false);
  protected readonly I = ICONS;
  protected readonly profile = PROFILE;
  protected readonly tagline = TAGLINE;
  protected readonly lines = [word('MARIEM', 0, false), word('SAMEH', 6, true)];
  private readonly frame = viewChild.required<ElementRef<HTMLDivElement>>('frame');

  constructor() {
    let cleanup = () => {};
    afterNextRender(() => {
      if (this.reduced() || !matchMedia('(hover: hover)').matches) return;
      const el = this.frame().nativeElement;
      let raf = 0;
      const onMove = (e: PointerEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const x = e.clientX / innerWidth - 0.5;
          const y = e.clientY / innerHeight - 0.5;
          el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
          el.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
          el.style.setProperty('--mx', `${(x * 100 + 50).toFixed(1)}%`);
          el.style.setProperty('--my', `${(y * 100 + 50).toFixed(1)}%`);
        });
      };
      addEventListener('pointermove', onMove, { passive: true });
      cleanup = () => {
        cancelAnimationFrame(raf);
        removeEventListener('pointermove', onMove);
      };
    });
    inject(DestroyRef).onDestroy(() => cleanup());
  }

  protected explore() {
    sound.whoosh();
    navigate('universe');
  }

  protected terminal() {
    sound.open();
    navigate('os:terminal');
  }

  protected click() {
    sound.click();
  }
}
