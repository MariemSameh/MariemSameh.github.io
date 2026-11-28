import { describe, expect, it } from 'vitest';
import { EDUCATION, EXPERIENCE } from './experience';
import { NAV_ITEMS } from './profile';
import { PROJECTS } from './projects';
import { SKILL_LAYERS } from './skills';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from './work';

/** Guards against easy-to-make mistakes when editing the content files. */
describe('site content', () => {
  it('has unique, URL-safe project slugs', () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('does not feature removed projects', () => {
    const names = [...PROJECTS.map((p) => p.name), ...SIDE_PROJECTS.map((p) => p.name)].join(' ').toLowerCase();
    expect(names).not.toContain('neferx');
    expect(names).not.toContain('bookbazaar');
  });

  it('only uses http(s) links or null', () => {
    const urls = [
      ...PROJECTS.flatMap((p) => [p.repoUrl, p.liveUrl]),
      ...PROFESSIONAL_PRODUCTS.map((p) => p.url),
      ...SIDE_PROJECTS.flatMap((p) => [p.repoUrl, p.liveUrl]),
    ];
    for (const url of urls) if (url !== null) expect(url).toMatch(/^https:\/\//);
  });

  it('gives every gallery image local, dimensioned assets', () => {
    for (const g of PROJECTS.flatMap((p) => p.gallery)) {
      expect(g.src).toMatch(/^\/images\/projects\/.+\.webp$/);
      expect(g.width).toBeGreaterThan(0);
      expect(g.height).toBeGreaterThan(0);
      expect(g.alt.length).toBeGreaterThan(10);
    }
  });

  it('links education to existing projects only', () => {
    const slugs = new Set(PROJECTS.map((p) => p.slug));
    for (const e of EDUCATION) if (e.projectSlug) expect(slugs.has(e.projectSlug)).toBe(true);
  });

  it('maps every project technology to a skill in the expertise map', () => {
    const skills = new Set(SKILL_LAYERS.flatMap((l) => l.skills));
    for (const t of [...PROJECTS.flatMap((p) => p.stack), ...PROFESSIONAL_PRODUCTS.flatMap((p) => p.stack)]) {
      expect(skills.has(t), `${t} missing from skills.ts`).toBe(true);
    }
  });

  it('has unique nav ids and experience entries', () => {
    expect(new Set(NAV_ITEMS.map((n) => n.id)).size).toBe(NAV_ITEMS.length);
    expect(new Set(EXPERIENCE.map((e) => e.id)).size).toBe(EXPERIENCE.length);
  });
});
