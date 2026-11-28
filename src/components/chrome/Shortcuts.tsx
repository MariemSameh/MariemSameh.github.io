import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { CHAPTERS } from '../../content/profile';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui, useUi } from '../../lib/store';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

export const SHORTCUTS: readonly (readonly [string, string])[] = [
  ['1 – 6', 'Jump to a chapter'],
  ['T', 'Open the terminal'],
  ['M', 'Sound on / off'],
  ['?', 'Show this panel'],
  ['Esc', 'Close windows and dialogs'],
  ['↑↑↓↓←→←→ B A', 'You will see'],
];

function isTyping(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));
}

/** Global keyboard shortcuts + the Konami code easter egg. */
export function useGlobalShortcuts() {
  useEffect(() => {
    let konami = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      konami = key === KONAMI[konami] ? konami + 1 : key === KONAMI[0] ? 1 : 0;
      if (konami === KONAMI.length) {
        konami = 0;
        sound.whoosh();
        ui.warp();
        return;
      }
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-6]$/.test(e.key)) {
        const c = CHAPTERS[Number(e.key) - 1];
        if (c) {
          sound.whoosh();
          navigate(c.id);
        }
      } else if (key === 't') {
        e.preventDefault();
        sound.open();
        navigate('os:terminal');
      } else if (key === 'm') {
        sound.toggle();
      } else if (e.key === '?') {
        ui.setShortcuts(!ui.get().shortcutsOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

export function ShortcutsDialog() {
  const open = useUi((s) => s.shortcutsOpen);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && ui.setShortcuts(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-void/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => ui.setShortcuts(false)}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcuts-title"
            className="glass-strong glow-border w-full max-w-md rounded-3xl p-6"
            initial={{ y: 24, scale: 0.96 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 id="shortcuts-title" className="font-display text-lg">Keyboard shortcuts</h2>
              <button ref={closeRef} type="button" aria-label="Close" onClick={() => ui.setShortcuts(false)} className="grid h-9 w-9 place-items-center rounded-full border border-mist/20 hover:border-cyan/60">
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <dl className="divide-y divide-mist/10">
              {SHORTCUTS.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                  <dt>
                    <kbd className="rounded-md border border-mist/25 bg-void/60 px-2 py-0.5 font-mono text-xs text-cyan">{k}</kbd>
                  </dt>
                  <dd className="text-sm text-mist">{v}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
