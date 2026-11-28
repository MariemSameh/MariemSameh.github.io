import { signal } from '@angular/core';

/**
 * Tiny global UI store built on signals. Cross-section commands go through here:
 * the universe can open an OS window, the terminal can open a case study, etc.
 */

export type OsAppId = 'profile' | 'projects' | 'skills' | 'experience' | 'education' | 'resume' | 'contact' | 'terminal';
export type LabTab = 'architecture' | 'api' | 'database' | 'constellation';

let nonce = 0;

class UiStore {
  /** Changes every time some part of the site asks the OS to open an app. */
  readonly osRequest = signal<{ app: OsAppId; nonce: number } | null>(null);
  readonly labRequest = signal<{ tab: LabTab; nonce: number } | null>(null);
  readonly caseStudy = signal<string | null>(null);
  readonly shortcutsOpen = signal(false);
  /** Easter egg counter: each increment triggers a hyperspace jump of the starfield. */
  readonly warpCount = signal(0);

  openApp(app: OsAppId) {
    this.osRequest.set({ app, nonce: ++nonce });
  }
  openLab(tab: LabTab) {
    this.labRequest.set({ tab, nonce: ++nonce });
  }
  openCaseStudy(slug: string | null) {
    this.caseStudy.set(slug);
  }
  setShortcuts(open: boolean) {
    this.shortcutsOpen.set(open);
  }
  warp() {
    this.warpCount.update((n) => n + 1);
  }
}

export const ui = new UiStore();
