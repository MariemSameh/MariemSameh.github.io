import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Project } from '../../../content/models';
import { ParallaxDirective } from '../../../core/motion/parallax.directive';

/**
 * Quran Similarities: two real verse endings that differ by a single word
 * (Al-Baqarah 2:192 and the end of 2:226), the exact kind of pair the app finds,
 * over a screenshot of the live search.
 */
@Component({
  selector: 'app-quran-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ParallaxDirective],
  host: { class: 'block' },
  template: `
    <div class="relative aspect-[16/12] w-full sm:aspect-[16/11]">
      <div appParallax="-5" class="frame absolute top-0 right-0 w-[84%] bg-[#f4f3ef]">
        <img [src]="shot().src" [alt]="shot().alt" loading="lazy" decoding="async" [width]="shot().width" [height]="shot().height" />
      </div>

      <div
        appParallax="9"
        class="absolute bottom-0 left-0 w-[78%] rounded-2xl border border-white/10 bg-[#0a1712]/90 p-5 shadow-2xl backdrop-blur-md sm:p-7"
      >
        <p class="mb-4 flex items-center justify-between font-mono text-[0.62rem] tracking-[0.16em] text-[var(--muted)] uppercase">
          <span>Two verses · one word apart</span>
          <span class="text-[var(--accent)]">≥ 70% similar</span>
        </p>
        <div lang="ar" dir="rtl" class="space-y-3 font-[Amiri,'Traditional_Arabic','Scheherazade_New',serif] text-[clamp(1.05rem,2.1vw,1.7rem)] leading-loose text-[var(--ink)]">
          <p class="flex items-baseline justify-between gap-4">
            <span>فَإِنِ <mark class="diff">ٱنتَهَوْا۟</mark> فَإِنَّ ٱللَّهَ غَفُورٌ رَّحِيمٌ</span>
            <span class="shrink-0 font-sans text-xs text-[var(--muted)]">البقرة ١٩٢</span>
          </p>
          <p class="flex items-baseline justify-between gap-4">
            <span>… فَإِن <mark class="diff diff-2">فَآءُو</mark> فَإِنَّ ٱللَّهَ غَفُورٌ رَّحِيمٌ</span>
            <span class="shrink-0 font-sans text-xs text-[var(--muted)]">البقرة ٢٢٦</span>
          </p>
        </div>
        <div class="mt-5 h-px w-full overflow-hidden bg-white/10"><div class="meter h-full bg-[var(--accent)]"></div></div>
      </div>
    </div>
  `,
  styles: `
    .diff {
      background: transparent;
      color: var(--accent);
      background-image: linear-gradient(rgb(var(--accent-rgb) / 0.22), rgb(var(--accent-rgb) / 0.22));
      background-repeat: no-repeat;
      background-position: 100% 100%;
      background-size: 0% 100%;
      border-radius: 0.3em;
      padding: 0 0.15em;
      animation: mark 4s cubic-bezier(0.76, 0, 0.24, 1) infinite;
    }
    .diff-2 {
      animation-delay: 0.35s;
    }
    .meter {
      transform-origin: right;
      animation: meter 4s cubic-bezier(0.76, 0, 0.24, 1) infinite;
    }
    @keyframes mark {
      0%,
      12% {
        background-size: 0% 100%;
      }
      35%,
      80% {
        background-size: 100% 100%;
      }
      100% {
        background-size: 0% 100%;
        background-position: 0 100%;
      }
    }
    @keyframes meter {
      0% {
        transform: scaleX(0);
      }
      40%,
      85% {
        transform: scaleX(0.83);
      }
      100% {
        transform: scaleX(0);
      }
    }
  `,
})
export class QuranVisual {
  readonly project = input.required<Project>();
  protected readonly shot = computed(() => this.project().gallery.find((g) => g.src.includes('search'))!);
}
