import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { sound } from '../../lib/audio';
import { TAGLINE } from '../../content/profile';

interface P {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  hue: number;
  size: number;
  delay: number;
}

/** Samples the pixels of `text` drawn on an offscreen canvas into target points. */
function sampleText(text: string, w: number, h: number, step: number): { x: number; y: number }[] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  let fontSize = Math.min(w / (text.length * 0.78), h * 0.32);
  ctx.font = `700 ${fontSize}px "Unbounded Variable", system-ui, sans-serif`;
  const measured = ctx.measureText(text).width;
  if (measured > w * 0.82) {
    fontSize *= (w * 0.82) / measured;
    ctx.font = `700 ${fontSize}px "Unbounded Variable", system-ui, sans-serif`;
  }
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h * 0.44);
  const data = ctx.getImageData(0, 0, w, h).data;
  const pts: { x: number; y: number }[] = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3]! > 128) pts.push({ x, y });
    }
  }
  return pts;
}

/**
 * Chapter 01 intro gate. Particles drift in from deep space and assemble into the
 * name; the visitor enters with or without sound. Skippable from the first frame,
 * and only shown once per session.
 */
export function Intro({ onEnter, reduced }: { onEnter: () => void; reduced: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(reduced);
  const [leaving, setLeaving] = useState(false);
  const burstRef = useRef(false);
  const enterRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (ready) enterRef.current?.focus({ preventScroll: true });
  }, [ready]);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || document.documentElement.clientWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w < 640;
    const step = mobile ? 3 : w < 1200 ? 4 : 5;
    let targets = sampleText('MARIEM', w, h, step);
    const max = mobile ? 1400 : 3200;
    if (targets.length > max) {
      const keep = max / targets.length;
      targets = targets.filter(() => Math.random() < keep);
    }
    const particles: P[] = targets.map((t) => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.max(w, h) * (0.6 + Math.random() * 0.5);
      return {
        x: w / 2 + Math.cos(a) * r,
        y: h / 2 + Math.sin(a) * r,
        tx: t.x,
        ty: t.y,
        vx: 0,
        vy: 0,
        hue: 185 + (t.x / w) * 85,
        size: Math.random() * 1.3 + (mobile ? 1 : 1.2),
        delay: Math.random() * 500,
      };
    });
    const mouse = { x: -9999, y: -9999 };
    const start = performance.now();
    let raf = 0;
    let announced = false;

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const loop = (now: number) => {
      const t = now - start;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(7,10,19,0.28)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const burst = burstRef.current;
      for (const p of particles) {
        if (burst) {
          const dx = p.x - w / 2;
          const dy = p.y - h / 2;
          const d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * 1.6;
          p.vy += (dy / d) * 1.6;
        } else if (t > p.delay) {
          p.vx += (p.tx - p.x) * 0.012;
          p.vy += (p.ty - p.y) * 0.012;
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const md = mdx * mdx + mdy * mdy;
          if (md < 6400) {
            const f = (6400 - md) / 6400;
            p.vx += (mdx / 40) * f * 2.2;
            p.vy += (mdy / 40) * f * 2.2;
          }
        }
        p.vx *= burst ? 0.98 : 0.86;
        p.vy *= burst ? 0.98 : 0.86;
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = `hsla(${p.hue}, 95%, 72%, 0.95)`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      if (!announced && t > 1700) {
        announced = true;
        setReady(true);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);

  const enter = async (withSound: boolean) => {
    if (leaving) return;
    if (!withSound) sound.optOut();
    if (withSound) {
      await sound.enable();
      sound.intro();
    }
    burstRef.current = true;
    setLeaving(true);
    window.setTimeout(onEnter, reduced ? 0 : 420);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="intro-title"
      className="fixed inset-0 z-[80] overflow-hidden bg-void"
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: 0.6, delay: leaving ? 0.15 : 0 }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#070A13_85%)]" />

      <button
        type="button"
        onClick={() => enter(true)}
        className="absolute top-5 right-5 z-10 rounded-full border border-mist/20 bg-deep/50 px-4 py-2 font-mono text-[11px] tracking-[0.2em] text-mist uppercase backdrop-blur hover:border-cyan/60 hover:text-ink"
      >
        Skip intro
      </button>

      <div className="absolute inset-x-0 top-[58%] z-10 flex flex-col items-center px-6 text-center">
        <h1 id="intro-title" className={reduced ? 'font-display text-[clamp(2.6rem,12vw,8rem)] font-bold tracking-tight text-gradient' : 'sr-only'}>
          MARIEM
        </h1>
        <motion.p
          className="font-display text-[clamp(0.95rem,2.2vw,1.35rem)] tracking-wide text-ink/90"
          initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: reduced ? 0 : 1.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          Welcome to my digital frontier.
        </motion.p>
        <motion.p
          className="mt-2 font-mono text-[11px] tracking-[0.3em] text-mist uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: reduced ? 0 : 1.5, duration: 0.8 }}
        >
          {TAGLINE}
        </motion.p>

        <motion.div
          className="mt-9 flex flex-col items-center gap-4"
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <button ref={enterRef} type="button" onClick={() => enter(true)} className="btn btn-primary group !min-h-14 !px-8 !text-[13px] !tracking-[0.25em] uppercase" data-cursor="Enter">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-void/50" style={{ animation: 'pulse-ring 1.6s ease-out infinite' }} />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-void" />
            </span>
            Enter my world
            <Volume2 size={16} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => enter(false)} data-no-autosound className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-mist uppercase underline-offset-4 hover:text-ink hover:underline">
            <VolumeX size={14} aria-hidden="true" /> Enter without sound
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
