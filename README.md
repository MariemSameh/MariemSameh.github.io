# MARIEM — The Digital Frontier

*Beyond Code. Into Creation.*

The portfolio of **Mariem Sameh Salah**, Full-Stack Software Engineer. Live at **https://mariemsameh.github.io**.

Angular 22 (standalone components, signals, zoneless) · TypeScript · Three.js · GSAP + ScrollTrigger · Lenis · Tailwind CSS 4.

## The experience: six chapters, one universe

| # | Chapter | What it does |
| --- | --- | --- |
| 01 | **The Portal** | Real preloader (fonts, portrait, 3D chunk), particles that assemble the name, enter with or without sound. Skippable, shown once per session. |
| 02 | **The Universe** | A lazy-loaded Three.js solar system (plain three.js, custom shaders). Six bodies (About, Skills, Projects, Experience, Education, Contact) open real content. A button list mirrors it for touch, keyboard and screen readers; a CSS orbit replaces it when WebGL is unavailable. |
| 03 | **The Developer OS** | A small window manager: PROFILE / PROJECTS / SKILLS / EXPERIENCE / EDUCATION / RESUME.pdf / CONTACT / TERMINAL. Drag, focus, minimize, maximize, taskbar. Windows become sheets on phones. |
| 04 | **The Engineering Lab** | Architecture explorer with a traced request, API explorer, database (ERD) explorer and a technology constellation, all built from the actual repositories. |
| 05 | **Project Galaxy** | Each project is a world with its own palette and emblem, real screenshots in holographic frames, and a deep-linkable full-screen case study (`#case/<slug>`). Professional work and training projects follow. |
| 06 | **The Next Chapter** | Contact: email (mailto + copy), LinkedIn, GitHub, CV download and a compose-email form. |

### Interaction details

* Keyboard: `1`–`6` chapters · `T` terminal · `M` sound · `?` shortcuts · `Esc` closes windows and dialogs · Konami code → hyperspace.
* Terminal: `help`, `whoami`, `about`, `skills`, `projects`, `project <slug>`, `experience`, `education`, `contact`, `github`, `linkedin`, `cv`, `open <app>`, `goto <chapter>`, `ls`, `cat`, `sound on|off`, `clear`, `exit` — plus a few hidden ones. Tab completion and history.
* Sound is synthesized live with the Web Audio API (no audio files, nothing to license). Never autoplays; the choice is remembered for the session; the ambient bed drives the universe core and the starfield.
* Custom cursor and particle trail on mouse devices only.

## Run it

```bash
npm install
npm start          # http://localhost:4200
npm test           # content integrity tests (Vitest)
npm run build      # production build → dist/mariem-portfolio/browser
npm run deploy     # build + publish dist/ to the gh-pages branch
```

End-to-end QA (uses your installed Chrome through `playwright-core`):

```bash
npm run build && npm run preview   # serves the build on :4173, in one terminal
npm run qa                                       # desktop, mobile, reduced motion, no-WebGL
```

## Edit content

Everything visible lives in `src/app/content/`; components never hard-code facts.

| File | Holds |
| --- | --- |
| `profile.ts` | Name, title, summary, photo, CV, email, socials, chapters, universe destinations |
| `experience.ts` | Work, training, education and skill groups (from the CV) |
| `projects.ts` | The three case studies: theme, facts, problem/solution, features, contribution, architecture, decisions, screenshots, links |
| `work.ts` | Professional products (STONE Middle East) and training projects |
| `lab.ts` | Architecture models, API endpoints, database schemas and the technology constellation |

`src/app/content/content.test.ts` checks that files exist, links are https, every universe target and lab reference resolves, and every ERD relation points at a real entity.

## Accuracy

* Experience, education and skills come from the CV in `public/cv/`.
* Project details come from each repository. Lab endpoints, DTO field names, entities and rules are copied from source code (`energy-home`, `quran-similarities`, `its-lena/Wajbaah`); response *values* are illustrative and labelled as such.
* Screenshots are real (repository test runs and the live Hugging Face app). Wajbaah has no published screenshots, so its world shows its architecture instead.
* The CV PDF is generated from `cv-source/cv.html` with `npm run cv` (one A4 page, real links).

## Performance & accessibility

* three.js (~112 kB gzip) loads only with the universe; large screens prefetch it during the intro. The scene is created and its shaders compiled in idle time, and its render loop stops when off-screen.
* DPR is capped, particle counts scale with screen size, canvases pause in hidden tabs.
* `prefers-reduced-motion`: no smooth scrolling, no reveals, no parallax or cursor effects; all content visible.
* Skip link, focus management for dialogs, `Esc` everywhere, ARIA tabs/radios, keyboard-operable constellation.

## Open items

* `energy-home` and `quran-similarities` are private repositories. Make them public and set `repoUrl` in `projects.ts` to show source links.
