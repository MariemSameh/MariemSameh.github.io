import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, effect, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideDynamicIcon } from '@lucide/angular';
import { filter } from 'rxjs';
import { NAV_ITEMS, PROFILE } from '../../content/profile';
import { ICONS } from '../../core/icons/icons';
import { MagneticDirective } from '../../core/motion/magnetic.directive';
import { MotionService } from '../../core/motion/motion.service';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SocialIcon } from '../../shared/social-icon/social-icon';

@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LucideDynamicIcon, SocialIcon, MagneticDirective],
  host: {
    class: 'fixed inset-x-0 top-0 z-50 block',
    '(document:keydown.escape)': 'close()',
  },
  template: `
    <a href="#main" class="sr-only-focusable btn btn-ember fixed top-3 left-3 z-[70]"><span>Skip to content</span></a>

    <div
      class="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      [class]="hidden() && !open() ? '-translate-y-full' : 'translate-y-0'"
    >
      <div class="container-x flex h-16 items-center justify-between sm:h-20">
        <a routerLink="/" (click)="onBrand($event)" class="group flex items-center gap-3 text-snow mix-blend-difference" aria-label="Mariem Sameh, home">
          <span class="display display-i text-[1.7rem] leading-none transition-transform duration-700 group-hover:rotate-[-8deg]">ms</span>
          <span class="hidden h-4 w-px bg-current/30 sm:block"></span>
          <span class="hidden font-mono text-[0.68rem] tracking-[0.16em] uppercase sm:block">{{ profile.title }}</span>
        </a>

        <nav aria-label="Primary" class="hidden xl:block">
          <ul class="flex items-center gap-1 rounded-full border border-white/10 bg-night/60 p-1 backdrop-blur-md">
            @for (item of nav; track item.id) {
              <li>
                <a
                  [href]="'/#' + item.id"
                  (click)="sections.go(item.id, $event)"
                  class="relative block rounded-full px-4 py-2 text-[0.82rem] transition-colors duration-300"
                  [class]="sections.activeId() === item.id ? 'bg-snow text-night' : 'text-mist hover:text-snow'"
                  [attr.aria-current]="sections.activeId() === item.id ? 'location' : null"
                  >{{ item.label }}</a
                >
              </li>
            }
          </ul>
        </nav>

        <div class="flex items-center gap-2">
          <a
            appMagnetic
            [href]="profile.cvUrl"
            [attr.download]="profile.cvFileName"
            class="btn btn-line hidden !min-h-10 !px-5 text-[0.82rem] text-snow mix-blend-difference md:inline-flex"
          >
            <svg [lucideIcon]="ico.Download" [size]="15"></svg><span>CV</span>
          </a>
          <button
            type="button"
            class="btn btn-ember !min-h-10 !px-5 text-[0.82rem] xl:hidden"
            [attr.aria-expanded]="open()"
            aria-controls="site-menu"
            (click)="toggle()"
          >
            <span>{{ open() ? 'Close' : 'Menu' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Full-screen menu -->
    <div
      id="site-menu"
      #panel
      class="fixed inset-0 -z-10 overflow-y-auto bg-ink-900 transition-[clip-path] duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
      [style.clip-path]="open() ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)'"
      [attr.inert]="open() ? null : ''"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
    >
      <div class="container-x flex min-h-full flex-col pt-28 pb-10">
        <ul class="flex-1">
          @for (item of nav; track item.id; let i = $index) {
            <li class="overflow-hidden border-b border-line">
              <a
                [href]="'/#' + item.id"
                (click)="goMobile(item.id, $event)"
                class="group flex items-baseline justify-between gap-4 py-3 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                [style.transition-delay]="open() ? 150 + i * 50 + 'ms' : '0ms'"
                [class]="open() ? 'translate-y-0' : 'translate-y-full'"
              >
                <span class="display text-[clamp(2.6rem,9vw,5.5rem)] text-snow transition-colors duration-500 group-hover:text-ember">{{
                  item.label
                }}</span>
                <span class="font-mono text-xs text-fog">0{{ i + 1 }}</span>
              </a>
            </li>
          }
        </ul>
        <div class="mt-10 flex flex-wrap items-center justify-between gap-6">
          <a [href]="'mailto:' + profile.email" class="link-u text-lg text-snow">{{ profile.email }}</a>
          <div class="flex items-center gap-3">
            <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-ember"
              ><svg [lucideIcon]="ico.Download" [size]="17"></svg><span>Download CV</span></a
            >
            @for (s of profile.socials; track s.id) {
              <a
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
      </div>
    </div>
  `,
})
export class SiteHeader {
  protected readonly ico = ICONS;
  protected readonly profile = PROFILE;
  protected readonly nav = NAV_ITEMS;
  protected readonly sections = inject(SectionNavService);
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly open = signal(false);
  /** Hide on scroll down, show on scroll up. */
  protected readonly hidden = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let last = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        this.hidden.set(y > 160 && y > last);
        last = y;
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));

    effect(() => {
      const isOpen = this.open();
      this.motion.lockScroll(isOpen);
      if (isOpen) setTimeout(() => this.panel().nativeElement.querySelector<HTMLElement>('a')?.focus(), 60);
    });
  }

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  protected goMobile(id: string, event: Event): void {
    event.preventDefault();
    this.close();
    setTimeout(() => this.sections.go(id), 80);
  }

  protected onBrand(event: Event): void {
    this.close();
    if (this.router.url.split('#')[0] === '/') {
      event.preventDefault();
      this.motion.scrollToTop();
      history.replaceState(history.state, '', '/');
    }
  }
}
