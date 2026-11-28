import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ScrollProgress } from './layout/scroll-progress/scroll-progress';
import { SiteFooter } from './layout/site-footer/site-footer';
import { SiteHeader } from './layout/site-header/site-header';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, ScrollProgress, SiteHeader, SiteFooter],
  template: `
    <app-scroll-progress />
    <app-site-header />
    <main id="main" tabindex="-1" class="outline-none">
      <router-outlet />
    </main>
    <app-site-footer />
  `,
})
export class App {
  constructor() {
    // Keep anchor targets clear of the fixed header.
    inject(ViewportScroller).setOffset([0, 88]);
  }
}
