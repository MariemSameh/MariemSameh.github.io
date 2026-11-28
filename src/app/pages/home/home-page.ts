import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject } from '@angular/core';
import { NAV_ITEMS, PROFILE } from '../../content/profile';
import { MotionService } from '../../core/motion/motion.service';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SeoService } from '../../core/seo/seo.service';
import { About } from '../../sections/about/about';
import { Contact } from '../../sections/contact/contact';
import { Experience } from '../../sections/experience/experience';
import { Hero } from '../../sections/hero/hero';
import { Projects } from '../../sections/projects/projects';
import { Skills } from '../../sections/skills/skills';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hero, About, Skills, Projects, Experience, Contact],
  template: `
    <app-hero />
    <app-about />
    <app-skills />
    <app-projects />
    <app-experience />
    <app-contact />
  `,
})
export default class HomePage {
  constructor() {
    const sections = inject(SectionNavService);
    const motion = inject(MotionService);
    const destroyRef = inject(DestroyRef);

    inject(SeoService).update({
      title: `${PROFILE.fullName} · ${PROFILE.title}`,
      description: PROFILE.tagline,
      path: '/',
    });

    afterNextRender(() => {
      const stop = sections.observe(NAV_ITEMS.map((n) => n.id));
      // Fonts and images can shift layout after first paint; re-measure triggers once settled.
      document.fonts?.ready.then(() => motion.refreshScrollTriggers());
      destroyRef.onDestroy(stop);
    });
  }
}
