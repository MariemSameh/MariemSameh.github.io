import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { API_ENDPOINTS, ARCHITECTURES, DB_SCHEMAS, TECH_LINKS, TECH_NODES, TECH_USED_IN } from './lab';
import { CELESTIAL_BODIES, CHAPTERS, PROFILE } from './profile';
import { PROJECTS } from './projects';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from './work';

const pub = (p: string) => join(__dirname, '..', '..', '..', 'public', p);
const slugs = new Set(PROJECTS.map((p) => p.slug));
const APPS = ['profile', 'projects', 'skills', 'experience', 'education', 'resume', 'contact', 'terminal'];
const TABS = ['architecture', 'api', 'database', 'constellation'];

describe('profile', () => {
  it('points at files that exist', () => {
    expect(existsSync(pub(PROFILE.cvUrl))).toBe(true);
    expect(existsSync(pub(PROFILE.photo.src))).toBe(true);
    expect(existsSync(pub(PROFILE.photo.srcSmall))).toBe(true);
  });
  it('uses secure external links', () => {
    for (const s of PROFILE.socials) expect(s.url).toMatch(/^(https:\/\/|mailto:)/);
  });
});

describe('projects', () => {
  it('have unique slugs and real screenshots on disk', () => {
    expect(slugs.size).toBe(PROJECTS.length);
    for (const p of PROJECTS) for (const g of p.gallery) expect(existsSync(pub(g.src)), g.src).toBe(true);
  });
  it('never link a demo or repo over plain http', () => {
    const urls = [...PROJECTS.flatMap((p) => [p.repoUrl, p.liveUrl]), ...PROFESSIONAL_PRODUCTS.map((p) => p.url), ...SIDE_PROJECTS.flatMap((p) => [p.repoUrl, p.liveUrl])];
    for (const u of urls.filter(Boolean)) expect(u).toMatch(/^https:\/\//);
  });
  it('explain a missing repository link', () => {
    for (const p of PROJECTS) if (!p.repoUrl) expect(p.repoNote, p.slug).toBeTruthy();
  });
  it('mark the project that is not on the CV', () => {
    expect(PROJECTS.some((p) => !p.inCv)).toBe(true);
  });
});

describe('universe', () => {
  it('every body navigates somewhere real', () => {
    const chapterIds = new Set<string>(CHAPTERS.map((c) => c.id));
    for (const b of CELESTIAL_BODIES) {
      const [kind, arg] = b.target.split(':');
      if (kind === 'os') expect(APPS).toContain(arg);
      else if (kind === 'lab') expect(TABS).toContain(arg);
      else expect(chapterIds.has(kind!), b.target).toBe(true);
    }
  });
});

describe('engineering lab', () => {
  it('references existing projects', () => {
    for (const a of ARCHITECTURES) expect(slugs.has(a.projectSlug)).toBe(true);
    for (const e of API_ENDPOINTS) expect(slugs.has(e.projectSlug), e.id).toBe(true);
    for (const s of DB_SCHEMAS) expect(slugs.has(s.projectSlug)).toBe(true);
  });
  it('traces only through layers that exist', () => {
    for (const a of ARCHITECTURES) {
      const ids = new Set(a.layers.map((l) => l.id));
      for (const s of a.trace.steps) expect(ids.has(s.layer), `${a.projectSlug}:${s.layer}`).toBe(true);
    }
  });
  it('draws relations between existing entities', () => {
    for (const s of DB_SCHEMAS) {
      const ids = new Set(s.entities.map((e) => e.id));
      for (const r of s.relations) {
        expect(ids.has(r.from), `${s.projectSlug}:${r.from}`).toBe(true);
        expect(ids.has(r.to), `${s.projectSlug}:${r.to}`).toBe(true);
      }
    }
  });
  it('has endpoints with unique ids and at least one response', () => {
    expect(new Set(API_ENDPOINTS.map((e) => e.id)).size).toBe(API_ENDPOINTS.length);
    for (const e of API_ENDPOINTS) expect(e.responses.length).toBeGreaterThan(0);
  });
  it('links constellation nodes that exist, each with usage', () => {
    const ids = new Set(TECH_NODES.map((n) => n.id));
    for (const [a, b] of TECH_LINKS) {
      expect(ids.has(a), a).toBe(true);
      expect(ids.has(b), b).toBe(true);
    }
    for (const n of TECH_NODES) expect(TECH_USED_IN[n.id]?.length, n.id).toBeGreaterThan(0);
  });
});
