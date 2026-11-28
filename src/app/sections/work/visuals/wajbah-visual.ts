import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Wajbah: the system as drawn from its source code. Clients → ASP.NET Core 7 API →
 * SQL Server (EF Core) + MongoDB (chat), with a SignalR hub pushing live reports to admin.
 * Requests travel along the edges as animated dashes.
 */
@Component({
  selector: 'app-wajbah-visual',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <figure class="relative w-full">
      <svg viewBox="0 0 640 460" class="h-auto w-full" role="img" aria-labelledby="wajbah-arch-title">
        <title id="wajbah-arch-title">
          Wajbah architecture: customer, chef and admin clients call an ASP.NET Core 7 Web API, which stores relational data in SQL Server
          through EF Core and conversations in MongoDB; a SignalR hub pushes live reports to the admin dashboard.
        </title>
        <defs>
          <pattern id="w-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="rgb(255 255 255 / 0.05)" />
          </pattern>
        </defs>
        <rect width="640" height="460" rx="24" fill="url(#w-grid)" />

        <!-- edges -->
        <g fill="none" stroke-width="1.5" class="edges">
          <path d="M110 112 V178" />
          <path d="M320 112 V178" />
          <path d="M530 112 V178" class="rev" />
          <path d="M210 262 V328" />
          <path d="M430 262 V328" />
          <path d="M598 220 C 630 220 630 70 598 70" class="hub" />
        </g>

        <!-- clients -->
        @for (c of clients; track c.label) {
          <g [attr.transform]="'translate(' + c.x + ' 40)'">
            <rect width="168" height="72" rx="14" class="node" />
            <text x="16" y="30" class="t-sub">{{ c.sub }}</text>
            <text x="16" y="52" class="t-main">{{ c.label }}</text>
          </g>
        }

        <!-- API -->
        <g transform="translate(26 178)">
          <rect width="588" height="84" rx="16" class="node api" />
          <text x="20" y="34" class="t-sub accent">ASP.NET CORE 7 · WEB API</text>
          <text x="20" y="60" class="t-main">9 controllers · JWT · AutoMapper DTOs · rate limiting</text>
        </g>

        <!-- stores -->
        <g transform="translate(110 328)">
          <rect width="200" height="92" rx="16" class="node" />
          <text x="18" y="34" class="t-sub">EF CORE 7</text>
          <text x="18" y="60" class="t-main">SQL Server</text>
          <text x="18" y="78" class="t-note">orders · menus · users</text>
        </g>
        <g transform="translate(330 328)">
          <rect width="200" height="92" rx="16" class="node" />
          <text x="18" y="34" class="t-sub">DOCUMENTS</text>
          <text x="18" y="60" class="t-main">MongoDB</text>
          <text x="18" y="78" class="t-note">chef ↔ customer chat</text>
        </g>

        <text x="604" y="150" text-anchor="end" class="t-sub accent">SIGNALR</text>
      </svg>
    </figure>
  `,
  styles: `
    .node {
      fill: rgb(255 255 255 / 0.03);
      stroke: rgb(255 255 255 / 0.14);
    }
    .api {
      fill: rgb(var(--accent-rgb) / 0.08);
      stroke: rgb(var(--accent-rgb) / 0.55);
    }
    .t-main {
      fill: var(--ink);
      font: 500 15px 'Geist Variable', sans-serif;
    }
    .t-sub {
      fill: var(--muted);
      font: 500 10px 'Geist Mono Variable', monospace;
      letter-spacing: 0.14em;
    }
    .t-note {
      fill: var(--muted);
      font: 400 11px 'Geist Variable', sans-serif;
    }
    .accent {
      fill: var(--accent);
    }
    .edges path {
      stroke: var(--accent);
      stroke-dasharray: 4 7;
      animation: flow 1.6s linear infinite;
    }
    .edges .rev {
      animation-direction: reverse;
    }
    .edges .hub {
      stroke-dasharray: 2 6;
      animation-duration: 1.1s;
    }
    @keyframes flow {
      to {
        stroke-dashoffset: -22;
      }
    }
  `,
})
export class WajbahVisual {
  protected readonly clients = [
    { x: 26, sub: 'CLIENT', label: 'Customer app' },
    { x: 236, sub: 'CLIENT', label: 'Chef app' },
    { x: 446, sub: 'MVC', label: 'Admin dashboard' },
  ];
}
