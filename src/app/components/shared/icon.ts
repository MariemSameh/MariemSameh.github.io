import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input } from '@angular/core';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Boxes, Briefcase, Building2, Check, Copy, Database, Download,
  ExternalLink, FileText, FolderGit2, GraduationCap, Info, Keyboard, KeyRound, Link2, Lock, Mail, Maximize2, Menu, Minimize2,
  Minus, Network, Play, RotateCcw, Route, Send, Sparkles, TerminalSquare, UserRound, Volume2, VolumeX, X,
  type IconNode,
} from 'lucide';

/** Every Lucide icon the site uses (plain data; rendered by <app-icon>). */
export const ICONS = {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Boxes, Briefcase, Building2, Check, Copy, Database, Download,
  ExternalLink, FileText, FolderGit2, GraduationCap, Info, Keyboard, KeyRound, Link2, Lock, Mail, Maximize2, Menu, Minimize2,
  Minus, Network, Play, RotateCcw, Route, Send, Sparkles, TerminalSquare, UserRound, Volume2, VolumeX, X,
} satisfies Record<string, IconNode>;

const NS = 'http://www.w3.org/2000/svg';

/**
 * Renders a Lucide icon by building the SVG with DOM APIs (no innerHTML, nothing to sanitize).
 * Decorative by default: give the surrounding control an accessible label.
 */
@Component({
  selector: 'app-icon',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
})
export class Icon {
  readonly icon = input.required<IconNode>();
  readonly size = input(16);
  readonly strokeWidth = input(2);
  private readonly host = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  constructor() {
    effect(() => {
      const svg = document.createElementNS(NS, 'svg');
      const s = String(this.size());
      for (const [k, v] of Object.entries({ width: s, height: s, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': String(this.strokeWidth()), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) svg.setAttribute(k, v);
      for (const [tag, attrs] of this.icon()) {
        const el = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) if (v !== undefined) el.setAttribute(k, String(v));
        svg.appendChild(el);
      }
      this.host.replaceChildren(svg);
    });
  }
}
