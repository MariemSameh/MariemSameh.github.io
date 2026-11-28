import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MotionService } from '../motion/motion.service';

/**
 * Tracks which home-page section is in view and navigates to sections
 * from anywhere (home → smooth scroll, other routes → navigate + fragment).
 */
@Injectable({ providedIn: 'root' })
export class SectionNavService {
  private readonly router = inject(Router);
  private readonly motion = inject(MotionService);
  private observer?: IntersectionObserver;

  readonly activeId = signal<string | null>(null);

  observe(ids: readonly string[]): () => void {
    this.observer?.disconnect();
    const visible = new Map<string, number>();

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        let best: string | null = null;
        let bestRatio = 0;
        for (const id of ids) {
          const ratio = visible.get(id) ?? 0;
          if (ratio > bestRatio) {
            best = id;
            bestRatio = ratio;
          }
        }
        this.activeId.set(best);
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01, 0.25, 0.5, 1] },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) this.observer.observe(el);
    }
    return () => {
      this.observer?.disconnect();
      this.activeId.set(null);
    };
  }

  go(id: string, event?: Event): void {
    const onHome = this.router.url.split('#')[0].split('?')[0] === '/';
    if (onHome && this.motion.scrollToId(id)) {
      event?.preventDefault();
      history.replaceState(history.state, '', `#${id}`);
      return;
    }
    event?.preventDefault();
    void this.router.navigate(['/'], { fragment: id });
  }
}
