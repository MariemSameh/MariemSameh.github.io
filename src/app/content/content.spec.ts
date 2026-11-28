import { describe, expect, it } from 'vitest';
import { BRAND_MARKS } from '../core/icons/brand-marks';
import { TIMELINE } from './experience';
import { NAV_ITEMS } from './profile';
import { PROJECTS } from './projects';
import { SKILL_GROUPS } from './skills';

/** Guards against easy-to-make mistakes when editing the content files. */
describe('site content', () => {
  it('has unique, URL-safe project slugs', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('only links timeline entries to existing projects', () => {
    const slugs = new Set(PROJECTS.map((p) => p.slug));
    for (const entry of TIMELINE) {
      if (entry.projectSlug) expect(slugs.has(entry.projectSlug)).toBe(true);
    }
  });

  it('uses only http(s) links or null for project URLs', () => {
    for (const p of PROJECTS) {
      for (const url of [p.repoUrl, p.liveUrl]) {
        if (url !== null) expect(url).toMatch(/^https?:\/\//);
      }
    }
  });

  it('references only brand marks that exist', () => {
    const techs = [...SKILL_GROUPS.flatMap((g) => g.items), ...PROJECTS.flatMap((p) => p.stack)];
    for (const t of techs) {
      if (t.brand) expect(BRAND_MARKS[t.brand]).toBeDefined();
      else expect(t.monogram, `${t.name} needs a brand or monogram`).toBeTruthy();
    }
  });

  it('has unique nav ids', () => {
    const ids = NAV_ITEMS.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
