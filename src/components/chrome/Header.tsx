import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Menu, X, Keyboard } from 'lucide-react';
import { CHAPTERS, PROFILE } from '../../content/profile';
import type { ChapterId } from '../../content/types';
import { sound } from '../../lib/audio';
import { scrollToId } from '../../lib/scroll';
import { navigate } from '../../lib/navigate';
import { ui } from '../../lib/store';
import { SoundToggle } from './SoundToggle';
import { Magnetic } from './Magnetic';

export function useActiveChapter(): ChapterId {
  const [active, setActive] = useState<ChapterId>('portal');
  useEffect(() => {
    const ratios = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target.id, e.intersectionRatio);
        let best: string | null = null;
        let bestRatio = 0;
        for (const [id, r] of ratios) {
          if (r > bestRatio) {
            best = id;
            bestRatio = r;
          }
        }
        if (best) setActive(best as ChapterId);
      },
      { threshold: [0, 0.15, 0.3, 0.5, 0.7, 1], rootMargin: '-35% 0px -35% 0px' },
    );
    for (const c of CHAPTERS) {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return active;
}

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#55E6F2" />
          <stop offset=".5" stopColor="#4D8DFF" />
          <stop offset="1" stopColor="#9565FF" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="27" fill="none" stroke="url(#mark-g)" strokeWidth="2" opacity=".5" />
      <path d="M19 43V21l13 13 13-13v22" fill="none" stroke="url(#mark-g)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Owns the active-chapter state so chapter changes re-render only the header, not the whole site. */
export function Header() {
  const active = useActiveChapter();
  const [menuOpen, setMenuOpen] = useState(false);
  // Scroll progress is written straight to the DOM: no React render per scroll frame.
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLSpanElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const chapter = CHAPTERS.find((c) => c.id === active) ?? CHAPTERS[0]!;

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        setScrolled(p > 0.004);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const go = (target: string) => {
    sound.whoosh();
    setMenuOpen(false);
    window.setTimeout(() => navigate(target), menuOpen ? 250 : 0);
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${scrolled ? 'border-b border-mist/8 bg-void/92' : 'border-b border-transparent'}`}>
        <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-4">
          <a
            href="#portal"
            onClick={(e) => {
              e.preventDefault();
              go('portal');
            }}
            className="group flex items-center gap-3 rounded-full pr-2"
            aria-label="Mariem Sameh, back to the portal"
            data-cursor="Home"
          >
            <span className="transition-transform duration-700 ease-out-expo group-hover:rotate-[120deg]">
              <Mark size={34} />
            </span>
            <span className="hidden leading-tight sm:block">
              <span className="block font-display text-[13px] font-semibold tracking-[0.22em]">MARIEM</span>
              <span className="block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Digital Frontier</span>
            </span>
          </a>

          <div className="pointer-events-none hidden flex-1 justify-center lg:flex" aria-hidden="true">
            <div className="glass flex items-center gap-4 rounded-full px-5 py-2">
              <span className="font-mono text-[11px] text-cyan">{chapter.number}</span>
              <span className="font-mono text-[11px] tracking-[0.18em] text-ink/90 uppercase">{chapter.title}</span>
              <span className="relative h-px w-24 overflow-hidden bg-mist/20">
                <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-cyan to-violet will-change-transform" />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <SoundToggle />
            </div>
            <div className="sm:hidden">
              <SoundToggle compact />
            </div>
            <Magnetic className="hidden md:inline-flex">
              <a href={PROFILE.cvUrl} download={PROFILE.cvFileName} className="btn !min-h-10 !px-4 !text-[13px]" data-cursor="Download" onClick={() => sound.click()}>
                <Download size={15} aria-hidden="true" /> CV
              </a>
            </Magnetic>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => {
                sound.click();
                setMenuOpen(true);
              }}
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist/15 bg-deep/90 transition hover:border-cyan/50"
              data-cursor="Menu"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop chapter rail */}
      <nav aria-label="Chapters" className="fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 xl:block">
        <ol className="flex flex-col gap-3.5">
          {CHAPTERS.map((c) => {
            const isActive = c.id === active;
            return (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(c.id);
                  }}
                  aria-current={isActive ? 'true' : undefined}
                  className="group flex items-center justify-end gap-3"
                  data-cursor
                >
                  <span className={`font-mono text-[10px] tracking-[0.18em] uppercase transition-all duration-300 ${isActive ? 'text-ink opacity-100' : 'translate-x-2 text-mist opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>
                    {c.short}
                  </span>
                  <span className={`block rounded-full transition-all duration-500 ${isActive ? 'h-6 w-1.5 bg-gradient-to-b from-cyan to-violet shadow-[0_0_12px_#55E6F2]' : 'h-1.5 w-1.5 bg-mist/40 group-hover:bg-cyan'}`} />
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="fixed inset-0 z-[60] flex flex-col bg-void/90 backdrop-blur-2xl"
            initial={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.1rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 3rem) 2.1rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.1rem)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex h-[var(--header-h)] items-center justify-between">
              <span className="eyebrow">Navigate the frontier</span>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setMenuOpen(false);
                  menuBtnRef.current?.focus();
                }}
                aria-label="Close navigation"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist/20 hover:border-cyan/60"
                data-cursor="Close"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Site" className="container-x grid flex-1 content-center gap-10 overflow-y-auto py-8 md:grid-cols-[1.4fr_1fr]">
              <ol className="space-y-1">
                {CHAPTERS.map((c, i) => (
                  <motion.li key={c.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                    <a
                      href={`#${c.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(c.id);
                      }}
                      className="group flex items-baseline gap-4 py-1.5"
                    >
                      <span className="font-mono text-xs text-cyan">{c.number}</span>
                      <span className={`font-display text-[clamp(1.6rem,5vw,3.2rem)] leading-tight font-medium transition-colors group-hover:text-cyan ${c.id === active ? 'text-gradient' : ''}`}>{c.title}</span>
                    </a>
                  </motion.li>
                ))}
              </ol>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="space-y-6 self-end md:self-center">
                <div>
                  <p className="eyebrow mb-3">Quick open</p>
                  <ul className="flex flex-wrap gap-2">
                    {[
                      ['PROFILE.exe', 'os:profile'],
                      ['EXPERIENCE.exe', 'os:experience'],
                      ['EDUCATION.exe', 'os:education'],
                      ['TERMINAL.exe', 'os:terminal'],
                      ['API Explorer', 'lab:api'],
                      ['Database Explorer', 'lab:database'],
                    ].map(([label, target]) => (
                      <li key={target}>
                        <button type="button" className="chip hover:border-cyan/50 hover:text-ink" onClick={() => go(target!)}>
                          {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href={PROFILE.cvUrl} download={PROFILE.cvFileName} className="btn btn-primary">
                    <Download size={16} aria-hidden="true" /> Download CV
                  </a>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setMenuOpen(false);
                      ui.setShortcuts(true);
                    }}
                  >
                    <Keyboard size={16} aria-hidden="true" /> Shortcuts
                  </button>
                </div>
                <p className="text-sm text-mist">
                  <a className="underline decoration-mist/30 underline-offset-4 hover:text-cyan" href={`mailto:${PROFILE.email}`}>
                    {PROFILE.email}
                  </a>
                </p>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Deep links (#lab, #galaxy…): jump once layout settles, then correct for content that grew above. */
export function useScrollToHashOnLoad(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || id.startsWith('case/') || !document.getElementById(id)) return;
    let landed = -1;
    const t1 = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
      landed = window.scrollY;
    }, 250);
    const t2 = window.setTimeout(() => {
      const el = document.getElementById(id);
      // Only correct if the visitor has not scrolled in the meantime.
      if (el && Math.abs(window.scrollY - landed) < 4 && Math.abs(el.getBoundingClientRect().top) > 40) scrollToId(id, { focus: false });
    }, 1400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [ready]);
}
