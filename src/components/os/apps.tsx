import { useState, type ReactNode } from 'react';
import {
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  Network,
  Send,
  TerminalSquare,
  UserRound,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from '../../content/experience';
import { PROFILE } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui, type OsAppId } from '../../lib/store';
import { GithubIcon, LinkedinIcon } from '../chrome/BrandIcons';
import { Terminal } from './Terminal';

export interface AppDef {
  id: OsAppId;
  title: string;
  icon: LucideIcon;
  gradient: string;
  width: number;
  height: number;
  render: (ctx: { close: () => void; quiet: boolean }) => ReactNode;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-0">
      <h3 className="mb-3 font-mono text-[10px] tracking-[0.24em] text-cyan uppercase">{title}</h3>
      {children}
    </section>
  );
}

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      sound.click();
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard blocked: the visible mailto link still works */
    }
  };
  return { copied, copy };
}

function ProfileApp() {
  return (
    <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
      <img src={PROFILE.photo.srcSmall} alt={PROFILE.photo.alt} width={640} height={800} loading="lazy" className="aspect-[4/5] w-32 rounded-2xl object-cover ring-1 ring-mist/15 sm:w-full" />
      <div>
        <p className="font-mono text-[10px] tracking-[0.24em] text-mist uppercase">user · {PROFILE.location}</p>
        <h3 className="mt-1 font-display text-2xl font-semibold">{PROFILE.fullName}</h3>
        <p className="mt-1 text-cyan">
          {PROFILE.title} · {PROFILE.specialty}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-mist">{PROFILE.summary}</p>
        <Section title="Languages">
          <ul className="flex flex-wrap gap-2">
            {PROFILE.languages.map((l) => (
              <li key={l.name} className="chip">
                <span className="text-ink">{l.name}</span> {l.level}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Personal skills">
          <ul className="flex flex-wrap gap-2">
            {PROFILE.personalSkills.map((s) => (
              <li key={s} className="chip">
                {s}
              </li>
            ))}
          </ul>
        </Section>
        <div className="mt-6 flex flex-wrap gap-2">
          <a href={PROFILE.socials[0]!.url} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
            <GithubIcon size={14} /> GitHub
          </a>
          <a href={PROFILE.socials[1]!.url} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
            <LinkedinIcon size={14} /> LinkedIn
          </a>
          <button type="button" className="btn !min-h-9 !px-3.5 !text-xs" onClick={() => ui.openApp('experience')}>
            <Briefcase size={14} aria-hidden="true" /> EXPERIENCE.exe
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectsApp() {
  return (
    <div>
      <Section title="Featured · case studies">
        <ul className="space-y-2.5">
          {PROJECTS.map((p) => (
            <li key={p.slug} className="rounded-2xl border border-mist/10 bg-void/40 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: p.theme.accent }}>
                    {p.index} · {p.kicker}
                  </p>
                  <h4 className="mt-1 font-display text-base font-semibold">{p.name}</h4>
                  <p className="mt-1 text-sm text-mist">{p.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sound.open();
                    ui.openCaseStudy(p.slug);
                  }}
                  className="btn !min-h-9 shrink-0 !px-3.5 !text-xs"
                >
                  Case study <ExternalLink size={13} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Professional · STONE Middle East">
        <ul className="grid gap-2 sm:grid-cols-2">
          {PROFESSIONAL_PRODUCTS.map((p) => (
            <li key={p.name} className="rounded-xl border border-mist/10 p-3">
              <p className="text-sm font-semibold">
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:text-cyan">
                    {p.name} <ExternalLink size={11} className="inline" aria-hidden="true" />
                  </a>
                ) : (
                  p.name
                )}
              </p>
              <p className="text-xs text-mist">{p.kind}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Training & team projects">
        <ul className="grid gap-2 sm:grid-cols-2">
          {SIDE_PROJECTS.map((p) => (
            <li key={p.name} className="rounded-xl border border-mist/10 p-3">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-mist">{p.context}</p>
            </li>
          ))}
        </ul>
      </Section>
      <button type="button" className="btn btn-primary mt-6 !min-h-10 !text-xs" onClick={() => navigate('galaxy')}>
        <Sparkles size={14} aria-hidden="true" /> Enter the Project Galaxy
      </button>
    </div>
  );
}

function SkillsApp() {
  return (
    <div>
      <p className="mb-5 text-sm text-mist">Technologies from my CV and the repositories I built. No made-up percentages: open the constellation to see where each one is used.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {SKILL_GROUPS.map((g) => (
          <div key={g.id} className="rounded-2xl border border-mist/10 bg-void/40 p-4">
            <p className="text-sm font-semibold">{g.name}</p>
            <p className="mb-3 text-xs text-mist">{g.caption}</p>
            <ul className="flex flex-wrap gap-1.5">
              {g.skills.map((s) => (
                <li key={s} className="chip !text-[11px]">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-primary mt-6 !min-h-10 !text-xs" onClick={() => navigate('lab:constellation')}>
        <Network size={14} aria-hidden="true" /> Open the technology constellation
      </button>
    </div>
  );
}

function ExperienceApp() {
  return (
    <ol className="relative space-y-7 border-l border-mist/15 pl-6">
      {EXPERIENCE.map((e) => (
        <li key={e.id} className="relative">
          <span className="absolute top-1.5 -left-[1.95rem] h-3 w-3 rounded-full border-2 border-void bg-cyan shadow-[0_0_12px_#55E6F2]" aria-hidden="true" />
          <p className="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">{e.period}</p>
          <h3 className="mt-1 font-display text-lg font-semibold">{e.role}</h3>
          <p className="text-sm text-ink/80">
            {e.organization} · <span className="text-mist">{e.kind === 'work' ? 'Full-time' : 'Professional training'}</span>
          </p>
          <p className="mt-3 text-sm text-mist">{e.summary}</p>
          <ul className="mt-3 space-y-2">
            {e.points.map((p) => (
              <li key={p} className="flex gap-2.5 text-sm leading-relaxed">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {e.tags.map((t) => (
              <li key={t} className="chip !text-[10px]">
                {t}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function EducationApp() {
  return (
    <ul className="space-y-4">
      {EDUCATION.map((e) => (
        <li key={e.title} className="rounded-2xl border border-mist/10 bg-void/40 p-5">
          <p className="font-mono text-[10px] tracking-[0.22em] text-cyan uppercase">
            {e.kind === 'degree' ? 'Degree' : 'Certificate'} · {e.period}
          </p>
          <h3 className="mt-1.5 font-display text-lg font-semibold">{e.title}</h3>
          <p className="text-sm text-ink/80">{e.institution}</p>
          <ul className="mt-3 space-y-1.5">
            {e.points.map((p) => (
              <li key={p} className="flex gap-2.5 text-sm text-mist">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          {e.kind === 'degree' && (
            <button type="button" className="btn mt-4 !min-h-9 !px-3.5 !text-xs" onClick={() => ui.openCaseStudy('wajbah')}>
              Open the Wajbaah case study
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function ResumeApp() {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">PDF · 1 page</p>
          <p className="font-semibold">{PROFILE.cvFileName}</p>
        </div>
        <div className="flex gap-2">
          <a href={PROFILE.cvUrl} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
            Open <ExternalLink size={13} aria-hidden="true" />
          </a>
          <a href={PROFILE.cvUrl} download={PROFILE.cvFileName} className="btn btn-primary !min-h-9 !px-3.5 !text-xs" onClick={() => sound.click()}>
            <Download size={13} aria-hidden="true" /> Download
          </a>
        </div>
      </div>
      <div className="relative min-h-[22rem] flex-1 overflow-hidden rounded-xl border border-mist/10 bg-white/95">
        <object data={`${PROFILE.cvUrl}#view=FitH&toolbar=0`} type="application/pdf" className="absolute inset-0 h-full w-full" aria-label="Preview of Mariem Sameh's CV">
          <div className="grid h-full place-items-center bg-deep p-6 text-center text-sm text-mist">
            <p>
              Your browser can’t preview PDFs inline.
              <br />
              <a className="text-cyan underline" href={PROFILE.cvUrl} download={PROFILE.cvFileName}>
                Download the CV
              </a>{' '}
              instead.
            </p>
          </div>
        </object>
      </div>
    </div>
  );
}

export function ContactApp() {
  const { copied, copy } = useCopy();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject || 'Hello Mariem')}&body=${encodeURIComponent(message)}`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-mist/10 bg-void/40 p-3">
        <Mail size={16} className="text-cyan" aria-hidden="true" />
        <a href={`mailto:${PROFILE.email}`} className="text-sm font-semibold hover:text-cyan">
          {PROFILE.email}
        </a>
        <button type="button" onClick={() => copy(PROFILE.email)} className="chip ml-auto hover:text-ink" aria-label="Copy email address">
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          sound.click();
          window.location.href = mailto;
        }}
      >
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Subject</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-xl border border-mist/15 bg-void/60 px-3 py-2.5 text-sm outline-none focus:border-cyan/60" placeholder="An interesting challenge" />
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Message</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full resize-none rounded-xl border border-mist/15 bg-void/60 px-3 py-2.5 text-sm outline-none focus:border-cyan/60" placeholder="Tell me about the role or the project…" />
        </label>
        <button type="submit" className="btn btn-primary !min-h-10 !text-xs">
          <Send size={14} aria-hidden="true" /> Compose in your mail app
        </button>
      </form>
      <div className="flex flex-wrap gap-2">
        <a href={PROFILE.socials[1]!.url} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
          <LinkedinIcon size={14} /> LinkedIn
        </a>
        <a href={PROFILE.socials[0]!.url} target="_blank" rel="noopener noreferrer" className="btn !min-h-9 !px-3.5 !text-xs">
          <GithubIcon size={14} /> GitHub
        </a>
      </div>
    </div>
  );
}

export const APPS: readonly AppDef[] = [
  { id: 'profile', title: 'PROFILE.exe', icon: UserRound, gradient: 'from-cyan to-electric', width: 620, height: 520, render: () => <ProfileApp /> },
  { id: 'projects', title: 'PROJECTS.exe', icon: FolderGit2, gradient: 'from-violet to-electric', width: 640, height: 560, render: () => <ProjectsApp /> },
  { id: 'skills', title: 'SKILLS.exe', icon: Network, gradient: 'from-electric to-violet', width: 620, height: 520, render: () => <SkillsApp /> },
  { id: 'experience', title: 'EXPERIENCE.exe', icon: Briefcase, gradient: 'from-[#7FA8FF] to-violet', width: 640, height: 560, render: () => <ExperienceApp /> },
  { id: 'education', title: 'EDUCATION.exe', icon: GraduationCap, gradient: 'from-[#B79BFF] to-electric', width: 560, height: 480, render: () => <EducationApp /> },
  { id: 'resume', title: 'RESUME.pdf', icon: FileText, gradient: 'from-[#F4F6FF] to-[#A6B2CC]', width: 600, height: 600, render: () => <ResumeApp /> },
  { id: 'contact', title: 'CONTACT.exe', icon: Mail, gradient: 'from-[#8FF3FA] to-cyan', width: 480, height: 520, render: () => <ContactApp /> },
  { id: 'terminal', title: 'TERMINAL.exe', icon: TerminalSquare, gradient: 'from-[#1d2a4a] to-[#0b1222]', width: 640, height: 440, render: ({ close, quiet }) => <Terminal onExit={close} autoFocus={!quiet} /> },
];

export const appById = (id: OsAppId) => APPS.find((a) => a.id === id)!;
