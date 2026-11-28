import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ProjectTheme } from '../../content/types';

const STATES = ['Pending', 'Confirmed', 'Preparing', 'Shipped', 'Out for delivery', 'Delivered'];
const STATE_DOTS = STATES.map((s, i) => {
  const a = (i / STATES.length) * Math.PI * 2 - Math.PI / 2;
  return { s, x: 200 + Math.cos(a) * 150, y: 200 + Math.sin(a) * 150, last: i === STATES.length - 1 };
});
const PHARMA_STATES = ['Under review', 'Reviewing', 'Pending', 'Out for delivery', 'Delivered'];
const PHARMA_DOTS = PHARMA_STATES.map((s, i) => {
  const a = (i / PHARMA_STATES.length) * Math.PI * 2 - Math.PI / 2;
  return { s, x: 200 + Math.cos(a) * 140, y: 200 + Math.sin(a) * 140, last: i === PHARMA_STATES.length - 1 };
});
const VERSE_DOTS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { x: 200 + Math.cos(a) * 122, y: 200 + Math.sin(a) * 122, major: i % 6 === 0 };
});

/**
 * Per-project emblem drawn in SVG, so each world has its own identity:
 *  - commerce: an order travelling around its state machine
 *  - verses:   two near-identical lines with one highlighted difference
 *  - kitchen:  a plate orbited by chef and customer with a chat channel between
 */
@Component({
  selector: 'app-motif',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full w-full', 'aria-hidden': 'true' },
  template: `
    @switch (theme().motif) {
      @case ('commerce') {
        <svg viewBox="0 0 400 400" class="h-full w-full">
          <circle cx="200" cy="200" r="150" fill="none" [attr.stroke]="theme().accent" stroke-opacity=".18" />
          <circle cx="200" cy="200" r="110" fill="none" [attr.stroke]="theme().accent2" stroke-opacity=".2" stroke-dasharray="3 8" [style]="spin(50, true)" />
          <g [style]="spin(36)">
            @for (d of stateDots; track d.s) {
              <circle [attr.cx]="d.x" [attr.cy]="d.y" r="6" [attr.fill]="d.last ? theme().accent : '#10182B'" [attr.stroke]="theme().accent" />
            }
            <circle cx="350" cy="200" r="11" [attr.fill]="theme().accent" opacity=".9" [style.filter]="'drop-shadow(0 0 10px ' + theme().accent + ')'" />
          </g>
          <g transform="translate(200 205)" [attr.stroke]="theme().accent" stroke-width="1.5" fill="none">
            <path d="M0 -52 L56 -24 L0 4 L-56 -24 Z" [attr.fill]="theme().accent + '14'" />
            <path d="M-56 -24 L-56 36 L0 64 L0 4" [attr.fill]="theme().accent2 + '18'" />
            <path d="M56 -24 L56 36 L0 64" [attr.fill]="theme().accent + '0d'" />
            <path d="M-28 -38 L28 -10" stroke-opacity=".6" />
          </g>
          <text x="200" y="320" text-anchor="middle" [attr.fill]="theme().accent" class="font-mono text-[11px] tracking-[0.3em]">EN · AR</text>
        </svg>
      }
      @case ('verses') {
        <svg viewBox="0 0 400 400" class="h-full w-full">
          @for (r of [150, 122, 94]; track r; let i = $index) {
            <circle cx="200" cy="200" [attr.r]="r" fill="none" [attr.stroke]="i === 1 ? theme().accent2 : theme().accent" [attr.stroke-opacity]="0.14 + i * 0.06" [attr.stroke-dasharray]="i === 0 ? '1 6' : null" [style]="i === 0 ? spin(80) : ''" />
          }
          <g [style]="spin(60, true)">
            @for (d of verseDots; track $index) {
              <circle [attr.cx]="d.x" [attr.cy]="d.y" [attr.r]="d.major ? 4 : 2" [attr.fill]="d.major ? theme().accent : theme().accent2" [attr.opacity]="d.major ? 1 : 0.5" />
            }
          </g>
          <g transform="translate(200 186)">
            @for (row of [0, 1]; track row) {
              <g [attr.transform]="'translate(0 ' + row * 30 + ')'">
                @for (x of [-66, -22, 22, 66]; track x; let i = $index) {
                  <rect [attr.x]="x - 18" y="-7" width="36" height="14" rx="7" [attr.fill]="i === 2 ? (row === 0 ? theme().accent : theme().accent2) : '#A6B2CC'" [attr.opacity]="i === 2 ? 0.95 : 0.22" />
                }
              </g>
            }
          </g>
          <text x="200" y="285" text-anchor="middle" [attr.fill]="theme().accent" class="font-mono text-[11px] tracking-[0.3em]">≥ 70% SIMILAR</text>
        </svg>
      }
      @case ('pharmacy') {
        <svg viewBox="0 0 400 400" class="h-full w-full">
          <circle cx="200" cy="200" r="140" fill="none" [attr.stroke]="theme().accent" stroke-opacity=".18" />
          <circle cx="200" cy="200" r="104" fill="none" [attr.stroke]="theme().accent2" stroke-opacity=".22" stroke-dasharray="2 7" [style]="spin(55, true)" />
          <g [style]="spin(40)">
            @for (d of pharmaDots; track d.s) {
              <circle [attr.cx]="d.x" [attr.cy]="d.y" r="6" [attr.fill]="d.last ? theme().accent : '#10182B'" [attr.stroke]="theme().accent" />
            }
          </g>
          <!-- capsule -->
          <g transform="rotate(-35 200 200)">
            <rect x="140" y="176" width="120" height="48" rx="24" fill="none" [attr.stroke]="theme().accent" stroke-width="1.8" />
            <path d="M200 176 h36 a24 24 0 0 1 0 48 h-36 z" [attr.fill]="theme().accent + '30'" />
            <path d="M200 176 h-36 a24 24 0 0 0 0 48 h36 z" [attr.fill]="theme().accent2 + '20'" />
            <line x1="200" y1="176" x2="200" y2="224" [attr.stroke]="theme().accent" stroke-width="1.2" stroke-opacity=".7" />
          </g>
          <!-- live notification pulse -->
          <circle cx="262" cy="138" r="7" [attr.fill]="theme().accent" [style.filter]="'drop-shadow(0 0 8px ' + theme().accent + ')'" />
          <circle cx="262" cy="138" r="7" fill="none" [attr.stroke]="theme().accent" [style.animation]="reduced() ? null : 'pulse-ring 2s ease-out infinite'" style="transform-box: fill-box; transform-origin: center" />
          <text x="200" y="320" text-anchor="middle" [attr.fill]="theme().accent" class="font-mono text-[11px] tracking-[0.3em]">LIVE ORDERS</text>
        </svg>
      }
      @default {
        <svg viewBox="0 0 400 400" class="h-full w-full">
          <circle cx="200" cy="200" r="150" fill="none" [attr.stroke]="theme().accent" stroke-opacity=".16" />
          <ellipse cx="200" cy="200" rx="150" ry="58" fill="none" [attr.stroke]="theme().accent2" stroke-opacity=".22" [style]="spin(40)" />
          <g [style]="spin(30)">
            <circle cx="350" cy="200" r="10" [attr.fill]="theme().accent" [style.filter]="'drop-shadow(0 0 8px ' + theme().accent + ')'" />
            <circle cx="50" cy="200" r="8" [attr.fill]="theme().accent2" [style.filter]="'drop-shadow(0 0 8px ' + theme().accent2 + ')'" />
            <path d="M60 200 Q200 120 340 200" fill="none" [attr.stroke]="theme().accent" stroke-opacity=".5" stroke-dasharray="4 6" />
          </g>
          <circle cx="200" cy="215" r="54" [attr.fill]="theme().accent + '12'" [attr.stroke]="theme().accent" stroke-width="1.5" />
          <circle cx="200" cy="215" r="36" fill="none" [attr.stroke]="theme().accent" stroke-opacity=".4" />
          @for (x of [-16, 0, 16]; track x; let i = $index) {
            <path [attr.d]="'M' + (200 + x) + ' 150 q8 -12 0 -24 q-8 -12 0 -24'" fill="none" [attr.stroke]="theme().accent2" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" [style.animation]="reduced() ? null : 'float ' + (3 + i * 0.6) + 's ease-in-out infinite'" />
          }
          <text x="200" y="320" text-anchor="middle" [attr.fill]="theme().accent" class="font-mono text-[11px] tracking-[0.3em]">CHEF ⇄ CUSTOMER</text>
        </svg>
      }
    }
  `,
})
export class Motif {
  readonly theme = input.required<ProjectTheme>();
  readonly reduced = input(false);
  protected readonly stateDots = STATE_DOTS;
  protected readonly verseDots = VERSE_DOTS;
  protected readonly pharmaDots = PHARMA_DOTS;

  protected spin(s: number, rev = false): string {
    return this.reduced() ? '' : `animation: spin-slow ${s}s linear infinite${rev ? ' reverse' : ''}; transform-origin: 200px 200px;`;
  }
}
