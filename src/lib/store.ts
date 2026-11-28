import { useSyncExternalStore } from 'react';

/**
 * Tiny global UI store (no dependency). Cross-section commands go through here:
 * the universe can open an OS window, the terminal can open a case study, etc.
 */

export type OsAppId = 'profile' | 'projects' | 'skills' | 'experience' | 'education' | 'resume' | 'contact' | 'terminal';
export type LabTab = 'architecture' | 'api' | 'database' | 'constellation';

export interface UiState {
  /** Increments every time some part of the site asks the OS to open an app. */
  osRequest: { app: OsAppId; nonce: number } | null;
  labRequest: { tab: LabTab; nonce: number } | null;
  caseStudy: string | null;
  shortcutsOpen: boolean;
  warp: number;
}

let state: UiState = { osRequest: null, labRequest: null, caseStudy: null, shortcutsOpen: false, warp: 0 };
const listeners = new Set<() => void>();
let nonce = 0;

function set(patch: Partial<UiState>) {
  state = { ...state, ...patch };
  for (const l of listeners) l();
}

export const ui = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  openApp(app: OsAppId) {
    set({ osRequest: { app, nonce: ++nonce } });
  },
  openLab(tab: LabTab) {
    set({ labRequest: { tab, nonce: ++nonce } });
  },
  openCaseStudy(slug: string | null) {
    set({ caseStudy: slug });
  },
  setShortcuts(open: boolean) {
    set({ shortcutsOpen: open });
  },
  /** Easter egg: hyperspace jump of the starfield. */
  warp() {
    set({ warp: state.warp + 1 });
  },
};

export function useUi<T>(selector: (s: UiState) => T): T {
  return useSyncExternalStore(ui.subscribe, () => selector(state), () => selector(state));
}
