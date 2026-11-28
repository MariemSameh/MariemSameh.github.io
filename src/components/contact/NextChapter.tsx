import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Keyboard, Mail, Send } from 'lucide-react';
import { CELESTIAL_BODIES, PROFILE, TAGLINE } from '../../content/profile';
import { sound } from '../../lib/audio';
import { useInView } from '../../lib/hooks';
import { ui } from '../../lib/store';
import { useCopy } from '../os/apps';
import { GithubIcon, LinkedinIcon } from '../chrome/BrandIcons';
import { Magnetic } from '../chrome/Magnetic';
import { Mark } from '../chrome/Header';

/** Finale: the six worlds of the universe converge into the mark. */
function Convergence({ play, reduced }: { play: boolean; reduced: boolean }) {
  return (
    <div className="relative mx-auto aspect-square w-[min(72vw,22rem)]" aria-hidden="true">
      <div className="absolute inset-0 rounded-full border border-mist/10" />
      <div className="absolute inset-[14%] rounded-full border border-dashed border-electric/20" style={{ animation: reduced ? undefined : 'spin-slow 50s linear infinite' }} />
      {CELESTIAL_BODIES.map((b, i) => {
        const a = (i / CELESTIAL_BODIES.length) * Math.PI * 2 - Math.PI / 2;
        const r = play ? 34 : 50;
        return (
          <span
            key={b.id}
            className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${50 + Math.cos(a) * r}%`,
              top: `${50 + Math.sin(a) * r}%`,
              background: b.color,
              boxShadow: `0 0 18px 2px ${b.color}`,
              opacity: play ? 1 : 0,
              transition: `left 1.6s cubic-bezier(.16,1,.3,1) ${i * 0.08}s, top 1.6s cubic-bezier(.16,1,.3,1) ${i * 0.08}s, opacity .8s ${i * 0.08}s`,
            }}
          />
        );
      })}
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="34" fill="none" stroke="url(#conv)" strokeWidth=".6" strokeDasharray="214" strokeDashoffset={play ? 0 : 214} style={{ transition: 'stroke-dashoffset 2.2s cubic-bezier(.16,1,.3,1) .4s' }} />
        <defs>
          <linearGradient id="conv">
            <stop offset="0" stopColor="#55E6F2" />
            <stop offset=".5" stopColor="#4D8DFF" />
            <stop offset="1" stopColor="#9565FF" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center" style={{ transform: play ? 'scale(1)' : 'scale(.6)', opacity: play ? 1 : 0, transition: 'transform 1.4s cubic-bezier(.16,1,.3,1) .9s, opacity 1s .9s' }}>
        <div className="relative">
          <span className="absolute inset-[-40%] rounded-full bg-electric/25 blur-2xl" />
          <span className="relative block">
            <Mark size={92} />
          </span>
        </div>
      </div>
    </div>
  );
}

/** Chapter 06 · The Next Chapter. */
export function NextChapter({ reduced }: { reduced: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>('-15%');
  const { copied, copy } = useCopy();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const year = new Date().getFullYear();

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    sound.click();
    const subject = name ? `Hello from ${name}` : 'An interesting challenge';
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pt-24 md:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(ellipse_at_50%_100%,rgb(149_101_255/0.22),transparent_60%)]" />
      <div className="container-x">
        <div ref={ref} className="text-center">
          <p data-reveal className="eyebrow flex items-center justify-center gap-3">
            <span className="font-display text-[0.8rem] tracking-normal text-ink/60">06</span>
            <span className="h-px w-8 bg-gradient-to-r from-cyan to-transparent" aria-hidden="true" />
            The Next Chapter
          </p>
          <div className="mt-10">
            <Convergence play={inView} reduced={reduced} />
          </div>
          <h2 id="contact-title" data-reveal className="mx-auto mt-10 max-w-5xl font-display text-[clamp(2.1rem,6.4vw,5.4rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
            Have an interesting challenge?
            <span className="text-gradient block">Let’s build something extraordinary.</span>
          </h2>
          <p data-reveal className="mx-auto mt-6 max-w-xl text-lg text-mist">
            I’m open to backend and full-stack engineering roles and to collaborations on APIs, data-heavy systems and practical AI products.
          </p>

          <div data-reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <a href={`mailto:${PROFILE.email}`} className="btn btn-primary !min-h-14 !px-7" data-cursor="Write" onClick={() => sound.click()}>
                <Mail size={17} aria-hidden="true" /> {PROFILE.email}
              </a>
            </Magnetic>
            <button type="button" onClick={() => copy(PROFILE.email)} className="btn !min-h-14" aria-label="Copy email address">
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? 'Copied!' : 'Copy email'}
            </button>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-[1fr_1.2fr]">
          <ul data-reveal className="grid gap-3">
            {[
              { href: PROFILE.socials[1]!.url, label: 'LinkedIn', sub: PROFILE.socials[1]!.handle, icon: <LinkedinIcon size={20} />, external: true },
              { href: PROFILE.socials[0]!.url, label: 'GitHub', sub: PROFILE.socials[0]!.handle, icon: <GithubIcon size={20} />, external: true },
              { href: PROFILE.cvUrl, label: 'Download CV', sub: 'PDF · 1 page', icon: <Download size={20} aria-hidden="true" />, download: true },
            ].map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  {...(l.download ? { download: PROFILE.cvFileName } : {})}
                  onClick={() => sound.click()}
                  className="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:!border-cyan/40"
                  data-cursor={l.download ? 'Download' : 'Open'}
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-ink transition group-hover:bg-gradient-to-br group-hover:from-cyan group-hover:to-violet group-hover:text-void">{l.icon}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{l.label}</span>
                    <span className="block text-xs text-mist">{l.sub}</span>
                  </span>
                  <ArrowUpRight size={18} className="text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <form data-reveal onSubmit={send} className="glass glow-border rounded-3xl p-6 sm:p-7" aria-labelledby="form-title">
            <h3 id="form-title" className="font-display text-lg font-semibold">
              Send a message
            </h3>
            <p className="mt-1 text-xs text-mist">Opens your email app with the message ready to send. Nothing is stored on this site.</p>
            <label className="mt-5 block">
              <span className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="w-full rounded-xl border border-mist/15 bg-void/60 px-3.5 py-3 text-sm outline-none transition focus:border-cyan/60" placeholder="Jane from Acme" />
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">The challenge</span>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} className="w-full resize-none rounded-xl border border-mist/15 bg-void/60 px-3.5 py-3 text-sm outline-none transition focus:border-cyan/60" placeholder="What are you building, and where could a backend engineer help?" />
            </label>
            <button type="submit" className="btn btn-primary mt-5 w-full" data-cursor="Send">
              <Send size={16} aria-hidden="true" /> Compose email
            </button>
          </form>
        </div>
      </div>

      <footer className="container-x mt-24 border-t border-mist/10 py-10">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div className="flex items-center gap-3">
            <Mark size={30} />
            <div>
              <p className="font-display text-xs tracking-[0.25em]">MARIEM — THE DIGITAL FRONTIER</p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-mist uppercase">{TAGLINE}</p>
            </div>
          </div>
          <p className="text-xs text-dim">
            © {year} {PROFILE.fullName} · Built with React, Three.js, GSAP & Tailwind · Sound synthesized live in your browser
          </p>
          <button type="button" onClick={() => ui.setShortcuts(true)} className="inline-flex items-center gap-2 font-mono text-[11px] text-mist hover:text-ink">
            <Keyboard size={14} aria-hidden="true" /> Shortcuts <kbd className="rounded border border-mist/25 px-1.5 text-cyan">?</kbd>
          </button>
        </div>
      </footer>
    </section>
  );
}
