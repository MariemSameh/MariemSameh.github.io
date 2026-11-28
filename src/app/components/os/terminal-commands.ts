import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from '../../content/experience';
import { CHAPTERS, PROFILE, TAGLINE } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui, type OsAppId } from '../../lib/store';

/* ───── Output model: terminal output is data, rendered by the Terminal template ───── */

/** Colour role of a text segment: k = command/cyan, v = label/violet, d = dim, e = error, g = gold, i = ink. */
export type Tone = 'k' | 'v' | 'd' | 'e' | 'g' | 'i';
export interface Seg {
  t: string;
  c?: Tone;
  href?: string;
}
export type Block =
  | { kind: 'text'; segs: Seg[] }
  | { kind: 'grid'; rows: [Seg[], Seg[]][] }
  | { kind: 'pre'; text: string; c?: Tone }
  | { kind: 'neofetch'; logo: string; rows: [string, string][] };

export type Result = Block[] | { clear: true } | { exit: true } | { error: string };

const txt = (...segs: (Seg | string)[]): Block => ({ kind: 'text', segs: segs.map((s) => (typeof s === 'string' ? { t: s } : s)) });
const k = (t: string): Seg => ({ t, c: 'k' });
const v = (t: string): Seg => ({ t, c: 'v' });
const d = (t: string): Seg => ({ t, c: 'd' });
const e = (t: string): Seg => ({ t, c: 'e' });
const i = (t: string): Seg => ({ t, c: 'i' });
const a = (t: string, href: string): Seg => ({ t, href });

export const APP_NAMES: Record<string, OsAppId> = {
  profile: 'profile',
  projects: 'projects',
  skills: 'skills',
  experience: 'experience',
  education: 'education',
  resume: 'resume',
  cv: 'resume',
  contact: 'contact',
};

export const FILES: Record<string, () => Block[]> = {
  'about.md': () => [txt(PROFILE.summary)],
  'stack.json': () => [{ kind: 'pre', text: JSON.stringify(Object.fromEntries(SKILL_GROUPS.map((g) => [g.id, g.skills])), null, 2) }],
  'resume.pdf': () => [txt('Binary file. Try ', k('cv'), ' to download it.')],
  '.secrets': () => [txt(d('Nothing here but a love for well-normalized schemas.'))],
};

interface Cmd {
  desc: string;
  hidden?: boolean;
  run: (args: string[]) => Result;
}

export const COMMANDS: Record<string, Cmd> = {
  help: {
    desc: 'List available commands',
    run: () => [
      {
        kind: 'grid',
        rows: Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => [[k(name)], [d(c.desc)]] as [Seg[], Seg[]]),
      },
      txt(d('Tab completes · ↑/↓ history · a few commands are hidden.')),
    ],
  },
  whoami: {
    desc: 'Who is behind this terminal',
    run: () => [txt(i(PROFILE.fullName), ` — ${PROFILE.title}, ${PROFILE.specialty.toLowerCase()}.`), txt(d(`${PROFILE.currently} · ${PROFILE.location}`))],
  },
  about: { desc: 'Professional summary', run: () => [txt(PROFILE.summary)] },
  skills: {
    desc: 'Technical skills by area',
    run: () => SKILL_GROUPS.map((g) => txt(v(g.name.padEnd(20, ' ')), ' ', g.skills.join(', '))),
  },
  projects: {
    desc: 'Featured projects (try: project energy-home)',
    run: () => [
      ...PROJECTS.map((p) => txt(k(p.slug.padEnd(20, ' ')), ` ${p.name} `, d(`— ${p.kicker}`))),
      txt(d(`Professional: ${PROFESSIONAL_PRODUCTS.map((p) => p.name).join(', ')}`)),
    ],
  },
  project: {
    desc: 'Open a project case study',
    run: ([slug]) => {
      const p = PROJECTS.find((x) => x.slug === slug || x.name.toLowerCase() === slug?.toLowerCase());
      if (!p) return { error: `Unknown project "${slug ?? ''}". Try: ${PROJECTS.map((x) => x.slug).join(', ')}` };
      ui.openCaseStudy(p.slug);
      return [txt('Opening ', k(p.name), ' case study…')];
    },
  },
  experience: {
    desc: 'Work history',
    run: () => EXPERIENCE.flatMap((x) => [txt(k(x.period), ` ${x.role} @ `, i(x.organization)), txt(d(x.summary))]),
  },
  education: {
    desc: 'Degree and certificates',
    run: () => EDUCATION.map((x) => txt(k(x.period), ` ${x.title} `, d(`— ${x.institution}`))),
  },
  contact: {
    desc: 'How to reach me',
    run: () => [
      txt('email ', a(PROFILE.email, `mailto:${PROFILE.email}`)),
      txt('linkedin ', a(PROFILE.socials[1]!.handle, PROFILE.socials[1]!.url)),
      txt('github ', a(PROFILE.socials[0]!.handle, PROFILE.socials[0]!.url)),
    ],
  },
  github: {
    desc: 'Open my GitHub profile',
    run: () => {
      window.open(PROFILE.socials[0]!.url, '_blank', 'noopener');
      return [txt('Opening ', a(PROFILE.socials[0]!.handle, PROFILE.socials[0]!.url), ' in a new tab…')];
    },
  },
  linkedin: {
    desc: 'Open my LinkedIn profile',
    run: () => {
      window.open(PROFILE.socials[1]!.url, '_blank', 'noopener');
      return [txt('Opening ', a(PROFILE.socials[1]!.handle, PROFILE.socials[1]!.url), ' in a new tab…')];
    },
  },
  cv: {
    desc: 'Download my CV (PDF)',
    run: () => {
      const el = document.createElement('a');
      el.href = PROFILE.cvUrl;
      el.download = PROFILE.cvFileName;
      document.body.appendChild(el);
      el.click();
      el.remove();
      return [txt('Downloading ', k(PROFILE.cvFileName), '…')];
    },
  },
  open: {
    desc: 'Open a window: open experience',
    run: ([name]) => {
      const app = name ? APP_NAMES[name.toLowerCase().replace(/\.(exe|pdf)$/, '')] : undefined;
      if (!app) return [txt(e(`Usage: open ${Object.keys(APP_NAMES).join(' | ')}`))];
      ui.openApp(app);
      return [txt('Launching ', k(app.toUpperCase()), '…')];
    },
  },
  goto: {
    desc: 'Travel to a chapter: goto lab',
    run: ([where]) => {
      const c = CHAPTERS.find((x) => x.id === where || x.short.toLowerCase() === where?.toLowerCase() || x.number === where);
      if (!c) return [txt(e(`Chapters: ${CHAPTERS.map((x) => x.id).join(', ')}`))];
      sound.whoosh();
      window.setTimeout(() => navigate(c.id), 200);
      return [txt('Warping to ', k(c.title), '…')];
    },
  },
  ls: {
    desc: 'List files',
    run: ([flag]) => [
      txt(
        ...Object.keys(FILES)
          .filter((f) => flag === '-a' || flag === '-la' || !f.startsWith('.'))
          .map((f) => ({ t: f + '    ', c: f.endsWith('.pdf') ? ('v' as Tone) : ('i' as Tone) })),
      ),
    ],
  },
  cat: {
    desc: 'Print a file: cat about.md',
    run: ([f]) => (f && FILES[f] ? FILES[f]() : [txt(e(`cat: ${f ?? ''}: No such file`))]),
  },
  sound: {
    desc: 'sound on | off',
    run: ([val]) => {
      if (val === 'on') void sound.enable();
      else if (val === 'off') sound.disable();
      else sound.toggle();
      return [txt(`Sound ${val ?? (sound.on ? 'off' : 'on')}.`)];
    },
  },
  date: { desc: 'Current date and time', run: () => [txt(new Date().toString())] },
  echo: { desc: 'Print text', run: (args) => [txt(args.join(' '))] },
  history: { desc: 'Command history', hidden: true, run: () => [] },
  clear: { desc: 'Clear the screen', run: () => ({ clear: true }) },
  exit: { desc: 'Close the terminal', run: () => ({ exit: true }) },

  /* ───── hidden easter eggs ───── */
  sudo: {
    desc: '',
    hidden: true,
    run: (args) =>
      args.join(' ').toLowerCase().includes('hire')
        ? [txt(k('[sudo]'), ' permission granted. Next step: ', a('send the offer details', `mailto:${PROFILE.email}?subject=Let's%20talk`), ' ✨')]
        : [txt(e('visitor is not in the sudoers file. This incident will be reported to Mariem.'))],
  },
  rm: { desc: '', hidden: true, run: () => [txt(e('Nice try. Every table here has a soft delete, a migration and a backup.'))] },
  coffee: {
    desc: '',
    hidden: true,
    run: () => [{ kind: 'pre', c: 'g', text: '   ( (\n    ) )\n  ........\n  |      |]\n  \\      /    brewing… the API will be ready in 5 minutes.\n   `----\'' }],
  },
  warp: {
    desc: '',
    hidden: true,
    run: () => {
      sound.whoosh();
      ui.warp();
      return [txt(k('Engaging hyperdrive…'))];
    },
  },
  neofetch: {
    desc: '',
    hidden: true,
    run: () => [
      {
        kind: 'neofetch',
        logo: '  __  __\n |  \\/  |\n | \\  / |\n | |\\/| |\n | |  | |\n |_|  |_|',
        rows: [
          ['OS', 'Developer OS (Angular · Three.js)'],
          ['Role', `${PROFILE.title} · ${PROFILE.specialty}`],
          ['Runtime', '.NET · Python · TypeScript'],
          ['Uptime', 'since 2020 (B.Sc. start)'],
          ['Motto', TAGLINE],
        ],
      },
    ],
  },
  hello: { desc: '', hidden: true, run: () => [txt('Hello, explorer 👋 Type help to see what I can do.')] },
  hi: { desc: '', hidden: true, run: () => [txt('Hi! Try whoami, projects or neofetch.')] },
  ping: { desc: '', hidden: true, run: () => [txt('pong · 1 ms · status 200 OK')] },
  '42': { desc: '', hidden: true, run: () => [txt('The answer is correct. The question is still in review.')] },
  pwd: { desc: '', hidden: true, run: () => [txt('/home/mariem/frontier')] },
};

export const COMMAND_NAMES = Object.keys(COMMANDS);
