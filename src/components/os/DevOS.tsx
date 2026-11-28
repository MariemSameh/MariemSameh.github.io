import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Maximize2, Minimize2, Minus, X } from 'lucide-react';
import { sound } from '../../lib/audio';
import { useInView, useIsMobile, useReducedMotion } from '../../lib/hooks';
import { useUi, type OsAppId } from '../../lib/store';
import { ChapterHeading } from '../chrome/ChapterHeading';
import { Mark } from '../chrome/Header';
import { APPS, appById, type AppDef } from './apps';

interface Win {
  id: OsAppId;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  quiet: boolean;
}

function AppIcon({ app, size = 'md' }: { app: AppDef; size?: 'sm' | 'md' }) {
  const Icon = app.icon;
  const s = size === 'sm' ? 'h-6 w-6 rounded-lg' : 'h-12 w-12 rounded-2xl';
  return (
    <span className={`relative grid ${s} shrink-0 place-items-center bg-gradient-to-br ${app.gradient} shadow-[0_10px_30px_-10px_rgb(77_141_255/0.6)] ring-1 ring-white/15`}>
      <span className="absolute inset-0 rounded-[inherit] bg-gradient-to-b from-white/25 to-transparent opacity-60" aria-hidden="true" />
      <Icon size={size === 'sm' ? 13 : 22} className={app.id === 'resume' ? 'relative text-void' : 'relative text-white'} aria-hidden="true" strokeWidth={1.8} />
    </span>
  );
}

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <time dateTime={now.toISOString()} className="font-mono text-[11px] text-mist tabular-nums">
      {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </time>
  );
}

/**
 * Chapter 03 · The Developer OS. A small window manager:
 * open / focus / minimize / maximize / close, draggable title bars on desktop,
 * full-height sheets on phones, and a taskbar.
 */
export function DevOS() {
  const mobile = useIsMobile();
  const reduced = useReducedMotion();
  const [sectionRef, seen] = useInView<HTMLElement>('-20%');
  const deskRef = useRef<HTMLDivElement>(null);
  const [wins, setWins] = useState<Win[]>([]);
  const zRef = useRef(10);
  const request = useUi((s) => s.osRequest);
  const booted = useRef(false);
  const winRefs = useRef(new Map<OsAppId, HTMLDivElement | null>());

  const focused = wins.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null;

  const open = useCallback(
    (id: OsAppId, quiet = false) => {
      if (!quiet) sound.open();
      setWins((ws) => {
        const z = ++zRef.current;
        const existing = ws.find((w) => w.id === id);
        if (existing) return ws.map((w) => (w.id === id ? { ...w, minimized: false, z } : w));
        const app = appById(id);
        const desk = deskRef.current?.getBoundingClientRect();
        const dw = desk?.width ?? 1000;
        const dh = desk?.height ?? 640;
        const w = Math.min(app.width, dw - 32);
        const h = Math.min(app.height, dh - 70);
        const n = ws.length;
        const left = dw >= 900 ? 250 : 16;
        const x = Math.max(16, Math.min(dw - w - 16, left + n * 30 + (id === 'terminal' ? Math.max(0, dw - left - w - 40) : 0)));
        const y = Math.max(16, Math.min(dh - h - 60, 24 + n * 28));
        return [...ws, { id, x, y, w, h, z, minimized: false, maximized: false, quiet }];
      });
    },
    [],
  );

  const close = useCallback((id: OsAppId) => {
    sound.close();
    setWins((ws) => ws.filter((w) => w.id !== id));
  }, []);

  const focus = (id: OsAppId) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, z: ++zRef.current, minimized: false } : w)));
  const minimize = (id: OsAppId) => {
    sound.close();
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
  };
  const toggleMax = (id: OsAppId) => {
    sound.click();
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, maximized: !w.maximized, z: ++zRef.current } : w)));
  };

  // Boot: the desktop session starts with the profile (and the terminal on large screens).
  const boot = useCallback(() => {
    if (booted.current) return;
    booted.current = true;
    if (window.innerWidth < 768) return;
    open('profile', true);
    if (window.innerWidth >= 1200) open('terminal', true);
  }, [open]);

  useEffect(() => {
    if (seen) boot();
  }, [seen, boot]);

  // Requests from the universe, terminal, nav and shortcuts: boot first, requested window on top.
  useEffect(() => {
    if (!request) return;
    boot();
    open(request.app);
    window.setTimeout(() => {
      const el = winRefs.current.get(request.app);
      el?.querySelector<HTMLElement>('input, [data-autofocus]')?.focus({ preventScroll: true });
    }, 450);
  }, [request, open, boot]);

  // Escape closes the focused window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !focused) return;
      const active = document.activeElement;
      if (active && deskRef.current?.contains(active)) close(focused);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focused, close]);

  // Keep windows inside the desktop when it resizes.
  useEffect(() => {
    const desk = deskRef.current;
    if (!desk) return;
    const ro = new ResizeObserver(() => {
      const r = desk.getBoundingClientRect();
      setWins((ws) =>
        ws.map((w) => {
          const width = Math.min(w.w, r.width - 32);
          const height = Math.min(w.h, r.height - 70);
          return { ...w, w: width, h: height, x: Math.max(8, Math.min(w.x, r.width - width - 8)), y: Math.max(8, Math.min(w.y, r.height - height - 60)) };
        }),
      );
    });
    ro.observe(desk);
    return () => ro.disconnect();
  }, []);

  const startDrag = (e: RPointerEvent<HTMLDivElement>, id: OsAppId) => {
    if (mobile || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    const win = wins.find((w) => w.id === id);
    if (!win || win.maximized) return;
    focus(id);
    const desk = deskRef.current!.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const el = winRefs.current.get(id);
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    let nx = win.x;
    let ny = win.y;
    const move = (ev: PointerEvent) => {
      nx = Math.max(-win.w + 120, Math.min(desk.width - 120, win.x + ev.clientX - startX));
      ny = Math.max(0, Math.min(desk.height - 100, win.y + ev.clientY - startY));
      if (el) el.style.translate = `${nx - win.x}px ${ny - win.y}px`;
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      if (el) el.style.translate = '';
      setWins((ws) => ws.map((w) => (w.id === id ? { ...w, x: nx, y: ny } : w)));
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  return (
    <section ref={sectionRef} id="os" aria-labelledby="os-title" className="relative py-24 md:py-32">
      <div className="container-x">
        <ChapterHeading
          id="os-title"
          number="03"
          kicker="The Developer OS"
          title={
            <>
              Boot into <span className="text-gradient">my workspace.</span>
            </>
          }
          lead="A working desktop: open applications, drag and stack windows, read my CV, or skip the mouse entirely and use the terminal."
        />

        <div data-reveal className="glow-border relative mt-12 overflow-hidden rounded-[1.75rem] bg-deep/40 shadow-[0_50px_120px_-40px_rgb(77_141_255/0.45)]">
          {/* Desktop */}
          <div ref={deskRef} className="grid-bg relative h-[min(82svh,46rem)] min-h-[34rem] overflow-hidden" role="application" aria-label="Developer OS desktop" aria-roledescription="desktop">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgb(149_101_255/0.16),transparent_55%),radial-gradient(ellipse_at_20%_90%,rgb(85_230_242/0.10),transparent_50%)]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.07]">
              <Mark size={260} />
            </div>

            {/* Icons */}
            <ul className={`relative z-[1] p-4 sm:p-6 ${mobile ? 'grid grid-cols-4 gap-x-2 gap-y-5' : 'grid w-max grid-flow-col grid-rows-4 gap-x-3 gap-y-2'}`} aria-label="Applications">
              {APPS.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => open(app.id)}
                    onPointerEnter={() => sound.hover()}
                    className="group flex w-full flex-col items-center gap-2 rounded-2xl p-2 text-center transition hover:bg-white/5 sm:w-24"
                    data-cursor="Open"
                  >
                    <span className="transition-transform duration-300 group-hover:-translate-y-1 group-active:scale-95">
                      <AppIcon app={app} />
                    </span>
                    <span className="max-w-full truncate font-mono text-[10px] tracking-wide text-ink/90 sm:text-[10.5px]">{app.title}</span>
                    {wins.some((w) => w.id === app.id) && <span className="-mt-1 h-1 w-1 rounded-full bg-cyan" aria-label="(open)" />}
                  </button>
                </li>
              ))}
            </ul>

            {/* Windows */}
            <AnimatePresence>
              {wins.map((w) => {
                const app = appById(w.id);
                const maxed = mobile || w.maximized;
                const isFocused = focused === w.id;
                return (
                  <motion.div
                    key={w.id}
                    ref={(el) => {
                      winRefs.current.set(w.id, el);
                    }}
                    role="dialog"
                    aria-label={app.title}
                    className={`absolute flex flex-col overflow-hidden border border-mist/15 bg-[#0c1324]/[0.97] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.85)] ${maxed ? 'rounded-none sm:rounded-xl' : 'rounded-2xl'} ${isFocused ? 'ring-1 ring-cyan/35' : ''}`}
                    style={{
                      zIndex: w.z,
                      left: maxed ? 8 : w.x,
                      top: maxed ? 8 : w.y,
                      width: maxed ? 'calc(100% - 16px)' : w.w,
                      height: maxed ? 'calc(100% - 68px)' : w.h,
                      pointerEvents: w.minimized ? 'none' : undefined,
                    }}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: 30, filter: 'blur(8px)' }}
                    animate={w.minimized ? { opacity: 0, scale: 0.6, y: 300, filter: 'blur(6px)' } : { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20, filter: 'blur(8px)' }}
                    transition={{ duration: reduced ? 0.01 : 0.42, ease: [0.16, 1, 0.3, 1] }}
                    onPointerDown={() => !isFocused && focus(w.id)}
                    aria-hidden={w.minimized}
                    inert={w.minimized}
                  >
                    <div
                      className={`flex h-11 shrink-0 items-center gap-3 border-b border-mist/10 px-3 select-none ${maxed ? '' : 'cursor-grab active:cursor-grabbing'}`}
                      onPointerDown={(e) => startDrag(e, w.id)}
                      onDoubleClick={() => !mobile && toggleMax(w.id)}
                    >
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => close(w.id)} aria-label={`Close ${app.title}`} className="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#ff5f57] max-sm:h-6 max-sm:w-6">
                          <X size={9} className="opacity-0 group-hover:opacity-100 max-sm:opacity-100" strokeWidth={3} color="#4a0002" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => minimize(w.id)} aria-label={`Minimize ${app.title}`} className="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#febc2e] max-sm:hidden">
                          <Minus size={9} className="opacity-0 group-hover:opacity-100" strokeWidth={3} color="#5a3c00" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => toggleMax(w.id)} aria-label={w.maximized ? `Restore ${app.title}` : `Maximize ${app.title}`} className="group grid h-3.5 w-3.5 place-items-center rounded-full bg-[#28c840] max-sm:hidden">
                          {w.maximized ? <Minimize2 size={8} className="opacity-0 group-hover:opacity-100" strokeWidth={3} color="#003d0c" aria-hidden="true" /> : <Maximize2 size={8} className="opacity-0 group-hover:opacity-100" strokeWidth={3} color="#003d0c" aria-hidden="true" />}
                        </button>
                      </div>
                      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 pr-12">
                        <AppIcon app={app} size="sm" />
                        <span className="truncate font-mono text-[11px] tracking-[0.12em] text-ink/90">{app.title}</span>
                      </div>
                    </div>
                    <div className={`thin-scrollbar min-h-0 flex-1 ${w.id === 'terminal' ? 'overflow-hidden' : 'overflow-y-auto p-5 sm:p-6'}`} data-lenis-prevent>
                      {app.render({ close: () => close(w.id), quiet: w.quiet })}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Taskbar */}
            <div className="absolute inset-x-2 bottom-2 z-[999] flex h-12 items-center gap-2 rounded-2xl border border-mist/10 bg-void/70 px-2.5 backdrop-blur-xl">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/5" aria-hidden="true">
                <Mark size={20} />
              </span>
              <ul className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto" aria-label="Open windows">
                {wins.length === 0 && <li className="pl-1 font-mono text-[10px] tracking-[0.16em] text-dim uppercase">No windows open · click an icon</li>}
                {wins.map((w) => {
                  const app = appById(w.id);
                  const active = focused === w.id;
                  return (
                    <li key={w.id}>
                      <button
                        type="button"
                        onClick={() => (active ? minimize(w.id) : (sound.click(), focus(w.id)))}
                        aria-pressed={active}
                        aria-label={`${app.title}${w.minimized ? ' (minimized)' : ''}`}
                        className={`flex h-9 items-center gap-2 rounded-xl px-2 transition ${active ? 'bg-white/10' : 'hover:bg-white/5'} ${w.minimized ? 'opacity-60' : ''}`}
                      >
                        <AppIcon app={app} size="sm" />
                        <span className="hidden font-mono text-[10px] lg:inline">{app.title}</span>
                        <span className={`h-1 w-1 rounded-full ${active ? 'bg-cyan' : 'bg-mist/50'}`} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <span className="hidden items-center gap-1.5 font-mono text-[10px] text-mist sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#28c840] shadow-[0_0_8px_#28c840]" aria-hidden="true" /> online
              </span>
              <Clock />
            </div>
          </div>
        </div>
        <p className="mt-4 text-center font-mono text-[11px] text-dim">
          Tip: press <kbd className="text-cyan">T</kbd> anywhere to open the terminal · drag title bars · double-click to maximize
        </p>
      </div>
    </section>
  );
}
