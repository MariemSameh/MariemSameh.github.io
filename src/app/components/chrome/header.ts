import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { CHAPTERS, PROFILE } from '../../content/profile';
import type { ChapterId } from '../../content/types';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui } from '../../lib/store';
import { ICONS, Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { Mark } from '../shared/mark';
import { SoundToggle } from './sound-toggle';

const QUICK_OPEN: readonly (readonly [string, string])[] = [
  ['PROFILE.exe', 'os:profile'],
  ['EXPERIENCE.exe', 'os:experience'],
  ['EDUCATION.exe', 'os:education'],
  ['TERMINAL.exe', 'os:terminal'],
  ['API Explorer', 'lab:api'],
  ['Database Explorer', 'lab:database'],
];

/**
 * Fixed header (logo, current chapter + progress, sound, CV, menu), the desktop chapter
 * rail and the full-screen navigation menu. Owns the active-chapter state so chapter
 * changes only update the header.
 */
@Component({
  selector: 'app-header',
  imports: [Icon, Magnetic, Mark, SoundToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-500" [class]="scrolled() ? 'border-mist/8 bg-void/92' : 'border-transparent'">
      <div class="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
        <a href="#portal" (click)="$event.preventDefault(); go('portal')" class="group flex items-center gap-3 rounded-full pr-2" aria-label="Mariem Sameh, back to the portal" data-cursor="Home">
          <span class="transition-transform duration-700 ease-out-expo group-hover:rotate-[120deg]"><app-mark [size]="34" /></span>
          <span class="hidden leading-tight sm:block">
            <span class="block font-display text-[13px] font-semibold tracking-[0.22em]">MARIEM</span>
            <span class="block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Digital Frontier</span>
          </span>
        </a>

        <div class="pointer-events-none hidden flex-1 justify-center lg:flex" aria-hidden="true">
          <div class="glass flex items-center gap-4 rounded-full px-5 py-2">
            <span class="font-mono text-[11px] text-cyan">{{ chapter().number }}</span>
            <span class="font-mono text-[11px] tracking-[0.18em] text-ink/90 uppercase">{{ chapter().title }}</span>
            <span class="relative h-px w-24 overflow-hidden bg-mist/20">
              <span #bar class="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-cyan to-violet will-change-transform"></span>
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <div class="hidden sm:block"><app-sound-toggle /></div>
          <div class="sm:hidden"><app-sound-toggle [compact]="true" /></div>
          <a appMagnetic [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn !min-h-10 !px-4 !text-[13px] max-md:!hidden" data-cursor="Download" (click)="click()">
            <app-icon [icon]="I.Download" [size]="15" /> CV
          </a>
          <button
            #menuBtn
            type="button"
            (click)="openMenu()"
            aria-label="Open navigation"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="site-menu"
            class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist/15 bg-deep/90 transition hover:border-cyan/50"
            data-cursor="Menu"
          >
            <app-icon [icon]="I.Menu" [size]="18" />
          </button>
        </div>
      </div>
    </header>

    <nav aria-label="Chapters" class="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 xl:block">
      <ol class="flex flex-col gap-3.5">
        @for (c of chapters; track c.id) {
          <li>
            <a [href]="'#' + c.id" (click)="$event.preventDefault(); go(c.id)" [attr.aria-current]="c.id === active() ? 'true' : null" class="group flex items-center justify-end gap-3" data-cursor>
              <span
                class="font-mono text-[10px] tracking-[0.18em] uppercase transition-all duration-300"
                [class]="c.id === active() ? 'text-ink opacity-100' : 'translate-x-2 text-mist opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100'"
                >{{ c.short }}</span
              >
              <span
                class="block rounded-full transition-all duration-500"
                [class]="c.id === active() ? 'h-6 w-1.5 bg-gradient-to-b from-cyan to-violet shadow-[0_0_12px_#55E6F2]' : 'h-1.5 w-1.5 bg-mist/40 group-hover:bg-cyan'"
              ></span>
            </a>
          </li>
        }
      </ol>
    </nav>

    @if (menuOpen()) {
      <div id="site-menu" role="dialog" aria-modal="true" aria-label="Navigation" class="fixed inset-0 z-[60] flex flex-col bg-void/90 backdrop-blur-2xl" animate.enter="anim-menu-in" animate.leave="anim-menu-out">
        <div class="container-x flex h-[var(--header-h)] items-center justify-between">
          <span class="eyebrow">Navigate the frontier</span>
          <button #closeBtn type="button" (click)="closeMenu()" aria-label="Close navigation" class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist/20 hover:border-cyan/60" data-cursor="Close">
            <app-icon [icon]="I.X" [size]="18" />
          </button>
        </div>
        <nav aria-label="Site" class="container-x grid flex-1 content-center gap-10 overflow-y-auto py-8 md:grid-cols-[1.4fr_1fr]">
          <ol class="space-y-1">
            @for (c of chapters; track c.id; let i = $index) {
              <li class="anim-rise" [style.animation-delay]="250 + i * 50 + 'ms'">
                <a [href]="'#' + c.id" (click)="$event.preventDefault(); go(c.id)" class="group flex items-baseline gap-4 py-1.5">
                  <span class="font-mono text-xs text-cyan">{{ c.number }}</span>
                  <span class="font-display text-[clamp(1.6rem,5vw,3.2rem)] leading-tight font-medium transition-colors group-hover:text-cyan" [class.text-gradient]="c.id === active()">{{ c.title }}</span>
                </a>
              </li>
            }
          </ol>
          <div class="anim-rise space-y-6 self-end [animation-delay:500ms] md:self-center">
            <div>
              <p class="eyebrow mb-3">Quick open</p>
              <ul class="flex flex-wrap gap-2">
                @for (q of quickOpen; track q[1]) {
                  <li><button type="button" class="chip hover:border-cyan/50 hover:text-ink" (click)="go(q[1])">{{ q[0] }}</button></li>
                }
              </ul>
            </div>
            <div class="flex flex-wrap gap-3">
              <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-primary"><app-icon [icon]="I.Download" /> Download CV</a>
              <button type="button" class="btn" (click)="showShortcuts()"><app-icon [icon]="I.Keyboard" /> Shortcuts</button>
            </div>
            <p class="text-sm text-mist">
              <a class="underline decoration-mist/30 underline-offset-4 hover:text-cyan" [href]="'mailto:' + profile.email">{{ profile.email }}</a>
            </p>
          </div>
        </nav>
      </div>
    }
  `,
})
export class Header {
  protected readonly I = ICONS;
  protected readonly profile = PROFILE;
  protected readonly chapters = CHAPTERS;
  protected readonly quickOpen = QUICK_OPEN;
  protected readonly active = signal<ChapterId>('portal');
  protected readonly chapter = computed(() => CHAPTERS.find((c) => c.id === this.active()) ?? CHAPTERS[0]!);
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);
  private readonly bar = viewChild.required<ElementRef<HTMLSpanElement>>('bar');
  private readonly menuBtn = viewChild.required<ElementRef<HTMLButtonElement>>('menuBtn');
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  constructor() {
    const destroy = inject(DestroyRef);

    // Scroll progress is written straight to the DOM: no change detection per scroll frame.
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        this.bar().nativeElement.style.transform = `scaleX(${p})`;
        this.scrolled.set(p > 0.004);
      });
    };

    afterNextRender(() => {
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      // Active chapter: the section covering the middle band of the viewport.
      const ratios = new Map<string, number>();
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) ratios.set(e.target.id, e.intersectionRatio);
          let best: string | null = null;
          let bestRatio = 0;
          for (const [id, r] of ratios) {
            if (r > bestRatio) {
              best = id;
              bestRatio = r;
            }
          }
          if (best) this.active.set(best as ChapterId);
        },
        { threshold: [0, 0.15, 0.3, 0.5, 0.7, 1], rootMargin: '-35% 0px -35% 0px' },
      );
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (el) io.observe(el);
      }
      destroy.onDestroy(() => io.disconnect());
    });

    // Menu: Esc closes, body scroll locked, focus moves into the dialog.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && this.closeMenu();
    effect(() => {
      if (this.menuOpen()) {
        window.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        setTimeout(() => this.closeBtn()?.nativeElement.focus());
      } else {
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = '';
      }
    });

    destroy.onDestroy(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    });
  }

  protected go(target: string) {
    sound.whoosh();
    const wasOpen = this.menuOpen();
    this.menuOpen.set(false);
    window.setTimeout(() => navigate(target), wasOpen ? 250 : 0);
  }

  protected openMenu() {
    sound.click();
    this.menuOpen.set(true);
  }

  protected closeMenu() {
    this.menuOpen.set(false);
    this.menuBtn().nativeElement.focus();
  }

  protected showShortcuts() {
    this.menuOpen.set(false);
    ui.setShortcuts(true);
  }

  protected click() {
    sound.click();
  }
}
