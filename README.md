# Mariem Sameh · Portfolio

Personal portfolio built with **Angular 22** (standalone components, signals, zoneless), **Tailwind CSS 4**, **GSAP** (scroll effects, lazy-loaded) and **Lucide** icons.

Visual identity, "Engineering Blueprint": deep navy and charcoal, a faint blueprint grid, a brass accent with tide (teal) as its counterpoint, and Fraunces, Inter and JetBrains Mono type.

## Run it

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build → dist/mariem-portfolio/browser
npm test           # content integrity tests (Vitest)
```

Requires Node.js ≥ 22.22 / 24.15 / 26.

## Edit your content

All text lives in `src/app/content/`. Components never hard-code content.

| File | What it holds |
| --- | --- |
| `profile.ts` | Name, hero copy, photo, CV path, email, socials, site URL, nav, hero API card |
| `about.ts` | About story, principles, "currently exploring", quick facts |
| `skills.ts` | Skill groups and their technologies (`span` controls the bento layout) |
| `projects.ts` | Projects: problem, solution, contributions, architecture, decisions, screenshots, links |
| `experience.ts` | Timeline entries (work, training, education) |

* **Missing links:** leave `repoUrl` / `liveUrl` as `null` to show an honest "coming soon" state.
* **Engineering notes:** add `{ title, body }` items to a project's `decisions` to replace the placeholder.
* **New icon:** import it from `lucide` and register it in `src/app/core/icons/icons.ts`.
* **New tech logo:** add it to `src/app/core/icons/brand-marks.ts` (paths from simple-icons) or use a `monogram`.

## Assets checklist

| Item | Where | Status |
| --- | --- | --- |
| Profile photo (portrait, ~900×1125, WebP) | `public/images/profile.webp`, then set `photo` in `profile.ts` | **Needed.** A monogram is shown until then |
| CV PDF | `public/cv/Mariem-Sameh-CV.pdf` | Added (from your CV) |
| Production URL | `siteUrl` in `profile.ts` | Set to https://mariemsameh.github.io |
| Project screenshots | `public/images/projects/<slug>/…`, listed in `screenshots` | **Needed** |
| Project card thumbnails (optional) | `thumbnail` in `projects.ts` | Optional. Generated architecture art is shown otherwise |
| GitHub repo / live demo URLs per project | `repoUrl` / `liveUrl` in `projects.ts` | **Needed** |
| Project years | `year` in `projects.ts` | Optional |
| Challenges & decisions per project | `decisions` in `projects.ts` | **Needed** |
| OG image / favicon / touch icon | `public/og-image.png`, `favicon.svg`, `apple-touch-icon.png` | Generated |

## Structure

```
src/app/
  content/     typed data (single source of truth) + content tests
  core/        icons, motion (GSAP service, reveal + spotlight directives), navigation, SEO
  shared/      tech chip, social icon, section heading, project cover
  layout/      header (with mobile menu), footer, scroll progress
  sections/    hero, about, skills, projects, experience, contact
  pages/       home, project detail (/projects/:slug, lazy-loaded)
```

## Notes

* Respects `prefers-reduced-motion`: intro, reveals, the orbiting badge and the rail animation are all disabled.
* The hero intro is pure CSS, and GSAP and ScrollTrigger load lazily for below-the-fold effects only. Initial transfer is about 104 kB.

## Deployment

The site is served by GitHub Pages from the `gh-pages` branch at https://mariemsameh.github.io.
After editing content, publish with:

```bash
npm run deploy   # builds, then pushes dist/ to gh-pages
```
