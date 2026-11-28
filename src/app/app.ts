import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MotionService } from './core/motion/motion.service';
import { Cursor } from './layout/cursor/cursor';
import { IntroLoader } from './layout/intro/intro-loader';
import { SiteHeader } from './layout/site-header/site-header';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SiteHeader, IntroLoader, Cursor],
  template: `
    <app-intro-loader />
    <app-site-header />
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
    <app-cursor />
  `,
})
export class App {
  constructor() {
    const motion = inject(MotionService);
    afterNextRender(() => void motion.startSmoothScroll());
  }
}
