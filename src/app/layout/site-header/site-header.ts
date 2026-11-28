import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NAV_ITEMS, PROFILE } from '../../content/profile';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SocialIcon } from '../../shared/social-icon/social-icon';
import { ICONS } from '../../core/icons/icons';

@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideDynamicIcon, RouterLink, SocialIcon],
  host: {
    class: 'fixed inset-x-0 top-0 z-50 block',
    '(document:keydown.escape)': 'close()',
  },
  template: `
    <a href="#main" class="sr-only-focusable btn btn-primary fixed top-3 left-3 z-[70]">Skip to content</a>

    <div class="container-x pt-3 sm:pt-4">
      <nav
        aria-label="Primary"
        class="flex h-14 items-center justify-between rounded-full pr-2 pl-3 transition-all duration-500 sm:h-16 sm:pl-4"
        [class]="scrolled() || open() ? 'glass shadow-[0_20px_50px_-25px_rgb(0_0_0/0.8)]' : 'border border-transparent'"
      >
        <a routerLink="/" class="group flex items-center gap-3" (click)="onBrand($event)" aria-label="Mariem Sameh, home">
          <span
            class="grid size-9 place-items-center rounded-full border border-brass/40 bg-brass/10 font-display text-lg leading-none text-brass italic transition duration-500 group-hover:rotate-[-8deg] group-hover:bg-brass group-hover:text-ink-950"
            aria-hidden="true"
            >m</span
          >
          <span class="hidden text-[0.95rem] font-medium tracking-tight text-paper sm:inline">{{ profile.fullName }}</span>
        </a>

        <ul class="hidden items-center gap-1 md:flex">
          @for (item of nav; track item.id) {
            <li>
              <a
                [href]="'/#' + item.id"
                (click)="sections.go(item.id, $event)"
                class="relative rounded-full px-4 py-2 text-sm transition-colors duration-300"
                [class]="sections.activeId() === item.id ? 'text-paper' : 'text-fog hover:text-paper'"
                [attr.aria-current]="sections.activeId() === item.id ? 'location' : null"
              >
                @if (sections.activeId() === item.id) {
                  <span class="absolute inset-0 -z-10 rounded-full bg-white/[0.06] ring-1 ring-white/10"></span>
                }
                {{ item.label }}
              </a>
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          <a
            [href]="profile.cvUrl"
            [attr.download]="profile.cvFileName"
            class="btn btn-ghost hidden !min-h-10 !px-4 text-sm lg:inline-flex"
          >
            <svg [lucideIcon]="ico.Download" [size]="16"></svg>
            CV
          </a>
          <button
            type="button"
            class="icon-btn md:hidden"
            [attr.aria-expanded]="open()"
            aria-controls="mobile-menu"
            [attr.aria-label]="open() ? 'Close menu' : 'Open menu'"
            (click)="toggle()"
          >
            @if (open()) {
              <svg [lucideIcon]="ico.X" [size]="20"></svg>
            } @else {
              <svg [lucideIcon]="ico.Menu" [size]="20"></svg>
            }
          </button>
        </div>
      </nav>
    </div>

    <!-- Mobile menu -->
    <div
      id="mobile-menu"
      #panel
      class="fixed inset-x-0 top-0 -z-10 h-dvh bg-ink-950/96 backdrop-blur-xl transition-[opacity,visibility] duration-500 md:hidden"
      [class]="open() ? 'visible opacity-100' : 'invisible opacity-0'"
      [attr.inert]="open() ? null : ''"
    >
      <div class="blueprint absolute inset-0 opacity-50" aria-hidden="true"></div>
      <div class="container-x relative flex h-full flex-col pt-28 pb-10">
        <p class="eyebrow mb-6">Navigate</p>
        <ul class="space-y-1">
          @for (item of nav; track item.id; let i = $index) {
            <li>
              <a
                [href]="'/#' + item.id"
                (click)="goMobile(item.id, $event)"
                class="group flex items-baseline gap-4 py-2.5 transition duration-500"
                [style.transition-delay]="open() ? 60 + i * 40 + 'ms' : '0ms'"
                [class]="open() ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'"
              >
                <span class="font-mono text-xs text-brass">0{{ i + 1 }}</span>
                <span class="display text-4xl group-hover:text-brass">{{ item.label }}</span>
              </a>
            </li>
          }
        </ul>
        <div class="mt-auto flex flex-wrap items-center gap-3">
          <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn btn-primary">
            <svg [lucideIcon]="ico.Download" [size]="18"></svg> Download CV
          </a>
          @for (s of profile.socials; track s.id) {
            <a
              [href]="s.url"
              target="_blank"
              rel="noopener noreferrer"
              class="icon-btn"
              [attr.aria-label]="s.label + ' (opens in a new tab)'"
            >
              <app-social-icon [id]="s.id" />
            </a>
          }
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
  private readonly doc = inject(DOCUMENT);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly scrolled = signal(false);
  protected readonly open = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const onScroll = () => this.scrolled.set(window.scrollY > 24);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => window.removeEventListener('scroll', onScroll));
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));

    // Lock page scroll + move focus into the menu while it is open.
    effect(() => {
      const isOpen = this.open();
      this.doc.body.style.overflow = isOpen ? 'hidden' : '';
      if (isOpen) {
        // Wait for the view to drop 'inert' before focusing.
        setTimeout(() => this.panel().nativeElement.querySelector<HTMLElement>('a')?.focus(), 50);
      }
    });
  }

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  protected goMobile(id: string, event: Event): void {
    this.close();
    // Wait a frame so the scroll lock is released before scrolling.
    event.preventDefault();
    requestAnimationFrame(() => this.sections.go(id));
  }

  protected onBrand(event: Event): void {
    this.close();
    const onHome = this.router.url.split('#')[0] === '/';
    if (onHome) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(history.state, '', '/');
    }
  }
}
