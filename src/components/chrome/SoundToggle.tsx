import { useEffect, useRef } from 'react';
import { sound } from '../../lib/audio';
import { useSound } from '../../lib/hooks';

/** Visible Sound ON/OFF control with a tiny live equalizer driven by the audio analyser. */
export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const on = useSound();
  const barsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const bars = Array.from(barsRef.current?.children ?? []) as HTMLElement[];
    const loop = (t: number) => {
      const lvl = sound.level();
      bars.forEach((b, i) => {
        const v = 0.25 + Math.abs(Math.sin(t * 0.004 + i * 1.3)) * 0.45 + lvl * 0.6;
        b.style.transform = `scaleY(${Math.min(1, v)})`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  return (
    <button
      type="button"
      onClick={() => {
        sound.toggle();
        if (!on) window.setTimeout(() => sound.click(), 60);
      }}
      data-no-autosound
      aria-pressed={on}
      aria-label={on ? 'Turn sound off (M)' : 'Turn sound on (M)'}
      title={on ? 'Sound on · press M to mute' : 'Sound off · press M to enable'}
      data-cursor={on ? 'Mute' : 'Sound'}
      className="group inline-flex h-10 items-center gap-2.5 rounded-full border border-mist/15 bg-deep/60 px-3.5 font-mono text-[11px] tracking-[0.16em] text-mist uppercase backdrop-blur-md transition hover:border-cyan/50 hover:text-ink"
    >
      <span ref={barsRef} aria-hidden="true" className="flex h-3.5 items-end gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`block h-full w-[2px] origin-bottom rounded-full transition-colors ${on ? 'bg-cyan' : 'bg-mist/50'}`}
            style={{ transform: on ? undefined : `scaleY(${[0.3, 0.55, 0.4, 0.25][i]})` }}
          />
        ))}
      </span>
      {!compact && <span>{on ? 'Sound on' : 'Sound off'}</span>}
    </button>
  );
}
