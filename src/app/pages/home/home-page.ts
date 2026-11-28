import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject } from '@angular/core';
import { NAV_ITEMS, PROFILE } from '../../content/profile';
import { MotionService } from '../../core/motion/motion.service';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { SeoService } from '../../core/seo/seo.service';
import { About } from '../../sections/about/about';
import { Contact } from '../../sections/contact/contact';
import { Education } from '../../sections/education/education';
import { Experience } from '../../sections/experience/experience';
import { Expertise } from '../../sections/expertise/expertise';
import { Hero } from '../../sections/hero/hero';
import { Work } from '../../sections/work/work';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hero, Work, About, Experience, Expertise, Education, Contact],
  template: `
    <app-hero />
    <app-work />
    <app-about />
    <app-experience />
    <app-expertise />
    <app-education />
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
      document.fonts?.ready.then(() => motion.refreshScrollTriggers());
      window.addEventListener('load', () => motion.refreshScrollTriggers(), { once: true });
      destroyRef.onDestroy(stop);
    });
  }
}
