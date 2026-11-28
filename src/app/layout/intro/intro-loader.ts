import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { MotionService } from '../../core/motion/motion.service';

const SEEN_KEY = 'ms-intro-seen';

/**
 * First-visit intro: a build log counts to 100 while the page boots, then the
 * screen lifts away as a row of glass panes, which hands off to the hero's pane reveal.
 * Shown once per session, only on the home page, never with reduced motion.
 */
@Component({
  selector: 'app-intro-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    @if (visible()) {
      <div class="fixed inset-0 z-[100] flex" [class.leaving]="leaving()">
        @for (p of panes; track p) {
          <div class="pane relative h-full flex-1 bg-ink-900" [style.--i]="p"></div>
        }
        <div class="content absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
          <div class="flex items-center justify-between font-mono text-[0.7rem] tracking-[0.16em] text-fog uppercase">
            <span>Mariem Sameh</span>
            <span>Portfolio · {{ year }}</span>
          </div>
          <div>
            <ul class="mb-6 space-y-1 font-mono text-xs text-fog">
              @for (line of log; track line; let i = $index) {
                <li [class.text-snow]="step() > i" [class.opacity-30]="step() <= i">
                  <span class="text-ember">{{ step() > i ? '✓' : '·' }}</span> {{ line }}
                </li>
              }
            </ul>
            <div class="flex items-end justify-between">
              <span class="display text-[clamp(5rem,18vw,14rem)] text-snow tabular-nums">{{ count() }}</span>
              <span class="mb-4 font-mono text-xs text-fog">%</span>
            </div>
            <div class="mt-4 h-px w-full bg-line">
              <div class="h-full origin-left bg-ember" [style.transform]="'scaleX(' + count() / 100 + ')'"></div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .pane {
      transition: transform 0.9s cubic-bezier(0.76, 0, 0.24, 1);
      transition-delay: calc(var(--i) * 60ms);
      border-right: 1px solid rgb(255 255 255 / 0.04);
    }
    .content {
      transition: opacity 0.4s;
    }
    .leaving .pane {
      transform: translateY(-101%);
    }
    .leaving .content {
      opacity: 0;
    }
  `,
})
export class IntroLoader {
  protected readonly panes = [0, 1, 2, 3, 4, 5];
  protected readonly log = ['schema migrated', 'api online', 'interface compiled', 'ai layer ready'];
  protected readonly year = new Date().getFullYear();
  protected readonly visible = signal(false);
  protected readonly leaving = signal(false);
  protected readonly count = signal(0);
  protected readonly step = signal(0);

  constructor() {
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);
    const html = document.documentElement;

    const finish = () => {
      html.classList.remove('is-loading');
      motion.introDone.set(true);
    };

    const isHome = location.pathname === '/' || location.pathname === '';
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
    } catch {
      /* storage unavailable */
    }

    if (motion.reducedMotion() || seen || !isHome) {
      finish();
      return;
    }

    this.visible.set(true);
    html.classList.add('is-loading');
    // Warm up the motion libraries while the intro plays.
    void motion.load();

    afterNextRender(() => {
      const duration = 1500;
      const start = performance.now();
      let frame = 0;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        this.count.set(Math.round(eased * 100));
        this.step.set(Math.floor(eased * (this.log.length + 0.999)));
        if (t < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          this.leaving.set(true);
          // Start the hero as the panes lift.
          setTimeout(finish, 250);
          setTimeout(() => {
            this.visible.set(false);
            try {
              sessionStorage.setItem(SEEN_KEY, '1');
            } catch {
              /* ignore */
            }
          }, 1400);
        }
      };
      frame = requestAnimationFrame(tick);
      destroyRef.onDestroy(() => cancelAnimationFrame(frame));
    });
  }
}
