import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Project } from '../../../content/models';
import { ParallaxDirective } from '../../../core/motion/parallax.directive';

/** Energy Home: workspace, Arabic RTL checkout and mobile account, layered at different depths. */
@Component({
  selector: 'app-energy-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ParallaxDirective],
  host: { class: 'block' },
  template: `
    <div class="relative aspect-[16/12] w-full sm:aspect-[16/11]">
      @if (shots(); as s) {
        <div appParallax="-5" class="frame absolute top-[4%] left-0 w-[80%] bg-white text-[#1d232e]">
          <div class="frame-bar border-b border-black/5"><i></i><i></i><i></i></div>
          <img [src]="s.admin.src" [alt]="s.admin.alt" loading="lazy" decoding="async" [width]="s.admin.width" [height]="s.admin.height" />
        </div>
        <div appParallax="7" class="frame absolute right-0 bottom-[2%] w-[60%] bg-white text-[#1d232e]">
          <div class="frame-bar border-b border-black/5"><i></i><i></i><i></i></div>
          <img [src]="s.rtl.src" [alt]="s.rtl.alt" loading="lazy" decoding="async" [width]="s.rtl.width" [height]="s.rtl.height" />
        </div>
        <div appParallax="14" class="phone absolute bottom-[-6%] left-[6%] w-[19%] min-w-[5.5rem]">
          <img [src]="s.mobile.src" [alt]="s.mobile.alt" loading="lazy" decoding="async" [width]="s.mobile.width" [height]="s.mobile.height" />
        </div>
        <span class="absolute top-0 right-0 rounded-full bg-[var(--accent)] px-3 py-1 font-mono text-[0.65rem] tracking-widest text-white uppercase">EN · عربي</span>
      }
    </div>
  `,
})
export class EnergyVisual {
  readonly project = input.required<Project>();
  protected readonly shots = computed(() => {
    const g = this.project().gallery;
    const by = (part: string) => g.find((x) => x.src.includes(part))!;
    return { admin: by('admin-order'), rtl: by('payment-ar-rtl'), mobile: by('account-mobile') };
  });
}
