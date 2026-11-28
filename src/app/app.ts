import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { PROFILE } from './content/profile';
import { sound } from './lib/audio';
import { finePointer, reducedMotion } from './lib/media';
import { startMotion } from './lib/motion';
import { scrollToId } from './lib/scroll';
import { hasWebGL } from './lib/webgl';
import { BackToTop } from './components/chrome/back-to-top';
import { Cursor } from './components/chrome/cursor';
import { Header } from './components/chrome/header';
import { ShortcutsDialog, installGlobalShortcuts } from './components/chrome/shortcuts';
import { Starfield } from './components/chrome/starfield';
import { NextChapter } from './components/contact/next-chapter';
import { CaseStudy } from './components/galaxy/case-study';
import { Galaxy } from './components/galaxy/galaxy';
import { Lab } from './components/lab/lab';
import { DevOS } from './components/os/dev-os';
import { Hero } from './components/portal/hero';
import { Intro } from './components/portal/intro';
import { Preloader } from './components/portal/preloader';
import { Universe } from './components/universe/universe';

type Phase = 'loading' | 'intro' | 'ready';
const ENTERED_KEY = 'frontier:entered';

function alreadyEntered(): boolean {
  try {
    // Deep links (#lab, #case/...) and return visits in this session skip the intro.
    return sessionStorage.getItem(ENTERED_KEY) === '1' || (location.hash.length > 1 && location.hash !== '#portal');
  } catch {
    return false;
  }
}

/** Deep links (#lab, #galaxy…): jump once layout settles, then correct for content that grew above. */
function scrollToHashOnLoad(destroy: DestroyRef) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || id.startsWith('case/') || !document.getElementById(id)) return;
  let landed = -1;
  const t1 = window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
    landed = window.scrollY;
  }, 250);
  const t2 = window.setTimeout(() => {
    const el = document.getElementById(id);
    // Only correct if the visitor has not scrolled in the meantime.
    if (el && Math.abs(window.scrollY - landed) < 4 && Math.abs(el.getBoundingClientRect().top) > 40) scrollToId(id, { focus: false });
  }, 1400);
  destroy.onDestroy(() => {
    window.clearTimeout(t1);
    window.clearTimeout(t2);
  });
}

@Component({
  selector: 'app-root',
  imports: [BackToTop, CaseStudy, Cursor, DevOS, Galaxy, Header, Hero, Intro, Lab, NextChapter, Preloader, ShortcutsDialog, Starfield, Universe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#os" class="sr-only z-[200] rounded-full bg-cyan px-4 py-2 font-semibold text-void focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
    <app-starfield />
    @if (fine() && !reduced()) {
      <app-cursor />
    }

    @if (phase() === 'loading') {
      <app-preloader [tasks]="tasks" (done)="onLoaded()" />
    }
    @if (phase() === 'intro') {
      <app-intro [reduced]="reduced()" (entered)="enter()" />
    }

    <div [attr.inert]="phase() !== 'ready' ? '' : null" [attr.aria-hidden]="phase() !== 'ready' ? 'true' : null">
      <app-header />
      <main class="overflow-x-clip">
        <app-hero [play]="phase() === 'ready'" [reduced]="reduced()" />
        <app-universe [reduced]="reduced()" />
        <app-dev-os />
        <app-lab />
        <app-galaxy [reduced]="reduced()" />
        <app-next-chapter [reduced]="reduced()" />
      </main>
      <app-back-to-top />
    </div>

    <app-case-study />
    <app-shortcuts-dialog />
  `,
})
export class App {
  protected readonly reduced = reducedMotion();
  protected readonly fine = finePointer();
  protected readonly phase = signal<Phase>('loading');

  /** Real preloading work: fonts, the portrait, and (large screens) the 3D chunk. */
  protected readonly tasks: readonly (() => Promise<unknown>)[] = [
    () => document.fonts.load('700 64px "Unbounded Variable"'),
    () => document.fonts.load('400 16px "Manrope Variable"'),
    () => {
      const img = new Image();
      img.src = window.innerWidth <= 640 ? PROFILE.photo.srcSmall : PROFILE.photo.src;
      return img.decode();
    },
    ...(hasWebGL() && window.innerWidth >= 1024 ? [() => import('./components/universe/universe-scene')] : []),
  ];

  constructor() {
    const destroy = inject(DestroyRef);
    installGlobalShortcuts(destroy);
    // Sound is on by default and starts on the first click / tap / key press.
    destroy.onDestroy(sound.autoStart());

    // Motion system (smooth scroll + scroll reveals) once the experience is live.
    let stopMotion: (() => void) | undefined;
    let cancelled = false;
    effect(() => {
      if (this.phase() !== 'ready' || this.reduced() || stopMotion) return;
      cancelled = false;
      startMotion()
        .then((c) => {
          if (cancelled) c();
          else stopMotion = c;
        })
        .catch(() => document.documentElement.classList.remove('js-motion'));
    });
    destroy.onDestroy(() => {
      cancelled = true;
      stopMotion?.();
    });
  }

  protected onLoaded() {
    if (alreadyEntered()) this.enter();
    else this.phase.set('intro');
  }

  protected enter() {
    try {
      sessionStorage.setItem(ENTERED_KEY, '1');
    } catch {
      /* private mode */
    }
    this.phase.set('ready');
    scrollToHashOnLoad(this.destroy);
  }

  private readonly destroy = inject(DestroyRef);
}
