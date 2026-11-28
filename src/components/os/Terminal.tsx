import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from '../../content/experience';
import { CHAPTERS, PROFILE, TAGLINE } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui, type OsAppId } from '../../lib/store';

interface Line {
  id: number;
  kind: 'input' | 'output' | 'error' | 'system';
  node: ReactNode;
}

type Result = ReactNode | { clear: true } | { exit: true } | { error: string };

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="text-cyan underline decoration-cyan/40 underline-offset-2 hover:decoration-cyan">
    {children}
  </a>
);

const K = ({ children }: { children: ReactNode }) => <span className="text-cyan">{children}</span>;
const V = ({ children }: { children: ReactNode }) => <span className="text-violet">{children}</span>;
const D = ({ children }: { children: ReactNode }) => <span className="text-mist">{children}</span>;

const APP_NAMES: Record<string, OsAppId> = {
  profile: 'profile',
  projects: 'projects',
  skills: 'skills',
  experience: 'experience',
  education: 'education',
  resume: 'resume',
  cv: 'resume',
  contact: 'contact',
};

const FILES: Record<string, () => ReactNode> = {
  'about.md': () => PROFILE.summary,
  'stack.json': () => (
    <pre className="whitespace-pre-wrap">{JSON.stringify(Object.fromEntries(SKILL_GROUPS.map((g) => [g.id, g.skills])), null, 2)}</pre>
  ),
  'resume.pdf': () => (
    <>
      Binary file. Try <K>cv</K> to download it.
    </>
  ),
  '.secrets': () => <D>Nothing here but a love for well-normalized schemas.</D>,
};

interface Cmd {
  desc: string;
  hidden?: boolean;
  run: (args: string[]) => Result;
}

const COMMANDS: Record<string, Cmd> = {
  help: {
    desc: 'List available commands',
    run: () => (
      <div className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-0.5">
        {Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => (
            <div key={name} className="contents">
              <K>{name}</K>
              <D>{c.desc}</D>
            </div>
          ))}
        <div className="col-span-2 mt-2">
          <D>Tab completes · ↑/↓ history · a few commands are hidden.</D>
        </div>
      </div>
    ),
  },
  whoami: {
    desc: 'Who is behind this terminal',
    run: () => (
      <>
        <span className="text-ink">{PROFILE.fullName}</span> — {PROFILE.title}, {PROFILE.specialty.toLowerCase()}.
        <br />
        <D>
          {PROFILE.currently} · {PROFILE.location}
        </D>
      </>
    ),
  },
  about: { desc: 'Professional summary', run: () => PROFILE.summary },
  skills: {
    desc: 'Technical skills by area',
    run: () => (
      <div className="space-y-0.5">
        {SKILL_GROUPS.map((g) => (
          <div key={g.id}>
            <V>{g.name.padEnd(20, ' ')}</V> {g.skills.join(', ')}
          </div>
        ))}
      </div>
    ),
  },
  projects: {
    desc: 'Featured projects (try: project energy-home)',
    run: () => (
      <div className="space-y-0.5">
        {PROJECTS.map((p) => (
          <div key={p.slug}>
            <K>{p.slug.padEnd(20, ' ')}</K> {p.name} <D>— {p.kicker}</D>
          </div>
        ))}
        <div className="mt-1">
          <D>Professional: {PROFESSIONAL_PRODUCTS.map((p) => p.name).join(', ')}</D>
        </div>
      </div>
    ),
  },
  project: {
    desc: 'Open a project case study',
    run: ([slug]) => {
      const p = PROJECTS.find((x) => x.slug === slug || x.name.toLowerCase() === slug?.toLowerCase());
      if (!p) return { error: `Unknown project "${slug ?? ''}". Try: ${PROJECTS.map((x) => x.slug).join(', ')}` };
      ui.openCaseStudy(p.slug);
      return (
        <>
          Opening <K>{p.name}</K> case study…
        </>
      );
    },
  },
  experience: {
    desc: 'Work history',
    run: () => (
      <div className="space-y-2">
        {EXPERIENCE.map((e) => (
          <div key={e.id}>
            <K>{e.period}</K> {e.role} @ <span className="text-ink">{e.organization}</span>
            <br />
            <D>{e.summary}</D>
          </div>
        ))}
      </div>
    ),
  },
  education: {
    desc: 'Degree and certificates',
    run: () => (
      <div className="space-y-1">
        {EDUCATION.map((e) => (
          <div key={e.title}>
            <K>{e.period}</K> {e.title} <D>— {e.institution}</D>
          </div>
        ))}
      </div>
    ),
  },
  contact: {
    desc: 'How to reach me',
    run: () => (
      <div className="space-y-0.5">
        <div>
          email <A href={`mailto:${PROFILE.email}`}>{PROFILE.email}</A>
        </div>
        <div>
          linkedin <A href={PROFILE.socials[1]!.url}>{PROFILE.socials[1]!.handle}</A>
        </div>
        <div>
          github <A href={PROFILE.socials[0]!.url}>{PROFILE.socials[0]!.handle}</A>
        </div>
      </div>
    ),
  },
  github: {
    desc: 'Open my GitHub profile',
    run: () => {
      window.open(PROFILE.socials[0]!.url, '_blank', 'noopener');
      return (
        <>
          Opening <A href={PROFILE.socials[0]!.url}>{PROFILE.socials[0]!.handle}</A> in a new tab…
        </>
      );
    },
  },
  linkedin: {
    desc: 'Open my LinkedIn profile',
    run: () => {
      window.open(PROFILE.socials[1]!.url, '_blank', 'noopener');
      return (
        <>
          Opening <A href={PROFILE.socials[1]!.url}>{PROFILE.socials[1]!.handle}</A> in a new tab…
        </>
      );
    },
  },
  cv: {
    desc: 'Download my CV (PDF)',
    run: () => {
      const a = document.createElement('a');
      a.href = PROFILE.cvUrl;
      a.download = PROFILE.cvFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return (
        <>
          Downloading <K>{PROFILE.cvFileName}</K>…
        </>
      );
    },
  },
  open: {
    desc: 'Open a window: open experience',
    run: ([name]) => {
      const app = name ? APP_NAMES[name.toLowerCase().replace(/\.(exe|pdf)$/, '')] : undefined;
      if (!app) return <span className="text-[#ff8a8a]">Usage: open {Object.keys(APP_NAMES).join(' | ')}</span>;
      ui.openApp(app);
      return (
        <>
          Launching <K>{app.toUpperCase()}</K>…
        </>
      );
    },
  },
  goto: {
    desc: 'Travel to a chapter: goto lab',
    run: ([where]) => {
      const c = CHAPTERS.find((x) => x.id === where || x.short.toLowerCase() === where?.toLowerCase() || x.number === where);
      if (!c) return <span className="text-[#ff8a8a]">Chapters: {CHAPTERS.map((x) => x.id).join(', ')}</span>;
      sound.whoosh();
      window.setTimeout(() => navigate(c.id), 200);
      return (
        <>
          Warping to <K>{c.title}</K>…
        </>
      );
    },
  },
  ls: {
    desc: 'List files',
    run: ([flag]) => (
      <div className="flex flex-wrap gap-x-5">
        {Object.keys(FILES)
          .filter((f) => flag === '-a' || flag === '-la' || !f.startsWith('.'))
          .map((f) => (
            <span key={f} className={f.endsWith('.pdf') ? 'text-violet' : 'text-ink'}>
              {f}
            </span>
          ))}
      </div>
    ),
  },
  cat: {
    desc: 'Print a file: cat about.md',
    run: ([f]) => (f && FILES[f] ? FILES[f]() : <span className="text-[#ff8a8a]">cat: {f ?? ''}: No such file</span>),
  },
  sound: {
    desc: 'sound on | off',
    run: ([v]) => {
      if (v === 'on') void sound.enable();
      else if (v === 'off') sound.disable();
      else sound.toggle();
      return <>Sound {v ?? (sound.on ? 'off' : 'on')}.</>;
    },
  },
  date: { desc: 'Current date and time', run: () => new Date().toString() },
  echo: { desc: 'Print text', run: (args) => args.join(' ') },
  history: { desc: 'Command history', hidden: true, run: () => null },
  clear: { desc: 'Clear the screen', run: () => ({ clear: true }) },
  exit: { desc: 'Close the terminal', run: () => ({ exit: true }) },

  /* ───── hidden easter eggs ───── */
  sudo: {
    desc: '',
    hidden: true,
    run: (args) =>
      args.join(' ').toLowerCase().includes('hire') ? (
        <>
          <K>[sudo]</K> permission granted. Next step: <A href={`mailto:${PROFILE.email}?subject=Let's%20talk`}>send the offer details</A> ✨
        </>
      ) : (
        <span className="text-[#ff8a8a]">visitor is not in the sudoers file. This incident will be reported to Mariem.</span>
      ),
  },
  rm: {
    desc: '',
    hidden: true,
    run: () => <span className="text-[#ff8a8a]">Nice try. Every table here has a soft delete, a migration and a backup.</span>,
  },
  coffee: {
    desc: '',
    hidden: true,
    run: () => (
      <pre className="leading-tight text-[#E7C77A]">{`   ( (
    ) )
  ........
  |      |]
  \\      /    brewing… the API will be ready in 5 minutes.
   \`----'`}</pre>
    ),
  },
  warp: {
    desc: '',
    hidden: true,
    run: () => {
      sound.whoosh();
      ui.warp();
      return <K>Engaging hyperdrive…</K>;
    },
  },
  neofetch: {
    desc: '',
    hidden: true,
    run: () => (
      <div className="flex flex-wrap gap-6">
        <pre className="leading-tight text-cyan">{`  __  __
 |  \\/  |
 | \\  / |
 | |\\/| |
 | |  | |
 |_|  |_|`}</pre>
        <div>
          <div>
            <K>mariem</K>@<K>frontier</K>
          </div>
          <div>
            <V>OS</V> Developer OS (React · Three.js)
          </div>
          <div>
            <V>Role</V> {PROFILE.title} · {PROFILE.specialty}
          </div>
          <div>
            <V>Runtime</V> .NET · Python · TypeScript
          </div>
          <div>
            <V>Uptime</V> since 2020 (B.Sc. start)
          </div>
          <div>
            <V>Motto</V> {TAGLINE}
          </div>
        </div>
      </div>
    ),
  },
  hello: { desc: '', hidden: true, run: () => 'Hello, explorer 👋 Type help to see what I can do.' },
  hi: { desc: '', hidden: true, run: () => 'Hi! Try whoami, projects or neofetch.' },
  ping: { desc: '', hidden: true, run: () => 'pong · 1 ms · status 200 OK' },
  '42': { desc: '', hidden: true, run: () => 'The answer is correct. The question is still in review.' },
  pwd: { desc: '', hidden: true, run: () => '/home/mariem/frontier' },
};

const NAMES = Object.keys(COMMANDS);

const BANNER = (
  <>
    <span className="text-ink">Mariem OS</span> <D>v1.0 · type</D> <K>help</K> <D>to list commands,</D> <K>whoami</K> <D>to start.</D>
  </>
);

export function Terminal({ onExit, autoFocus = true }: { onExit: () => void; autoFocus?: boolean }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: 'system', node: BANNER }]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const idRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const push = (kind: Line['kind'], node: ReactNode) => setLines((l) => [...l, { id: idRef.current++, kind, node }]);

  const run = (raw: string) => {
    const input = raw.trim();
    push('input', input);
    if (!input) return;
    setHistory((h) => [...h, input]);
    setCursor(-1);
    const [name = '', ...args] = input.split(/\s+/);
    const cmd = COMMANDS[name.toLowerCase()];
    if (name.toLowerCase() === 'history') {
      push('output', [...history, input].map((h, i) => `${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n'));
      return;
    }
    if (!cmd) {
      sound.close();
      push('error', `command not found: ${name}. Type "help".`);
      return;
    }
    const result = cmd.run(args);
    if (result && typeof result === 'object' && 'clear' in result) {
      setLines([]);
      return;
    }
    if (result && typeof result === 'object' && 'exit' in result) {
      onExit();
      return;
    }
    if (result && typeof result === 'object' && 'error' in result) {
      push('error', result.error);
      return;
    }
    if (result !== null && result !== undefined) push('output', result as ReactNode);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sound.click();
      run(value);
      setValue('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setValue(history[next] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursor < 0) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(-1);
        setValue('');
      } else {
        setCursor(next);
        setValue(history[next] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const [first, ...rest] = value.split(' ');
      if (rest.length === 0) {
        const matches = NAMES.filter((n) => n.startsWith(first ?? '') && !COMMANDS[n]!.hidden);
        if (matches.length === 1) setValue(`${matches[0]} `);
        else if (matches.length > 1) push('system', matches.join('   '));
      } else if (first === 'project') {
        const m = PROJECTS.map((p) => p.slug).filter((s) => s.startsWith(rest[0] ?? ''));
        if (m.length === 1) setValue(`project ${m[0]}`);
      } else if (first === 'open') {
        const m = Object.keys(APP_NAMES).filter((s) => s.startsWith(rest[0] ?? ''));
        if (m.length === 1) setValue(`open ${m[0]}`);
      } else if (first === 'goto') {
        const m = CHAPTERS.map((c) => c.id).filter((s) => s.startsWith(rest[0] ?? ''));
        if (m.length === 1) setValue(`goto ${m[0]}`);
      } else if (first === 'cat') {
        const m = Object.keys(FILES).filter((s) => s.startsWith(rest[0] ?? ''));
        if (m.length === 1) setValue(`cat ${m[0]}`);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key.length === 1) {
      sound.key();
    }
  };

  return (
    <div className="flex h-full min-h-[16rem] flex-col bg-[#060912]/80 font-mono text-[12.5px] leading-relaxed" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div ref={scrollRef} className="thin-scrollbar flex-1 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Terminal output" data-lenis-prevent>
        {lines.map((l) => (
          <div key={l.id} className={`mb-1.5 break-words whitespace-pre-wrap ${l.kind === 'error' ? 'text-[#ff8a8a]' : l.kind === 'system' ? 'text-mist' : 'text-ink/90'}`}>
            {l.kind === 'input' ? (
              <>
                <span className="text-cyan">mariem@frontier</span>
                <span className="text-mist">:~$</span> <span className="text-ink">{l.node}</span>
              </>
            ) : (
              l.node
            )}
          </div>
        ))}
        <label className="flex items-center gap-2">
          <span className="shrink-0">
            <span className="text-cyan">mariem@frontier</span>
            <span className="text-mist">:~$</span>
          </span>
          <span className="sr-only">Terminal command</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent text-ink caret-cyan outline-none focus-visible:outline-none"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            aria-describedby="term-hint"
          />
        </label>
        <p id="term-hint" className="sr-only">
          Type help and press Enter to list commands.
        </p>
      </div>
      <div className="flex gap-1.5 overflow-x-auto border-t border-mist/10 p-2 no-scrollbar">
        {['help', 'whoami', 'projects', 'experience', 'skills', 'contact', 'cv'].map((c) => (
          <button
            key={c}
            type="button"
            className="chip shrink-0 hover:border-cyan/50 hover:text-ink"
            onClick={(e) => {
              e.stopPropagation();
              sound.click();
              run(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
