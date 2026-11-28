# Mariem Sameh · Portfolio

Live at **https://mariemsameh.github.io**

Angular 22 (standalone, signals, zoneless) · Tailwind CSS 4 · GSAP (ScrollTrigger, SplitText) · Lenis · Lucide.

## Concept: "From schema to screen"

The portfolio presents engineering work the way an architect presents buildings: structure, layers, glass and light.

* **Glass & grid.** The portrait is full of glass panes and a window grid, so the grid became the motif. The hero photo is revealed pane by pane, and faint mullion lines run through the page.
* **Palette.** Night-glass ink, the glass blue of the photo, one ember accent, and a single warm "paper" spread (About) that breaks the dark rhythm like a magazine.
* **Type.** Fraunces (variable: weight, softness, "wonk") for display, Geist for UI, Geist Mono for technical labels. Hero letters react to the cursor through the variable axes.
* **Curated work.** Projects get uneven weight on purpose: three personal case studies, each with its own palette and a visual built from its real material, then professional products (clearly marked as employee contributions), then smaller training projects.

## Run it

```bash
npm install
npm start        # http://localhost:4200
npm test         # content integrity tests
npm run deploy   # build + publish to GitHub Pages (gh-pages branch)
```

## Edit content

All text lives in `src/app/content/`. Components never hard-code content.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, headline, intro, photo, CV, email, socials, nav |
| `projects.ts` | The three case studies: theme colours, facts, problem/solution, architecture, decisions, gallery, links |
| `work.ts` | Professional products (STONE Middle East) and training projects |
| `experience.ts` | Experience timeline and education/certification |
| `skills.ts` | The layered stack map. Every technology in a project's `stack` must exist here (a test checks it). |
| `about.ts` | About story and principles |

Sources: the CV for experience; each GitHub repository for project details. Screenshots are real (repo docs or captured from live apps).

## Motion & accessibility

* Hero entrance is pure CSS, so it never waits on JavaScript. GSAP, ScrollTrigger, SplitText and Lenis load lazily.
* The intro loader runs once per session, on the home page only.
* `prefers-reduced-motion` disables the intro, reveals, parallax, tilt, magnetic effects, cursor, smooth scrolling and page transitions.
* Reveals animate opacity (never `visibility`), so keyboard users can always reach content.
* Touch devices keep native scrolling; cursor, tilt and magnetic effects are desktop-only.

## Open items

* `energy-home` and `quran-similarities` repositories are **private**; their "source" links are hidden (`repoUrl: null` in `projects.ts`). Make them public and restore the URLs to show them.
* The live Quran Similarities Space shows "no results" on surah and verse-similarity pages; the deployed database may need re-seeding.
