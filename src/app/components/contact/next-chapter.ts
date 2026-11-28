import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input, signal, viewChild } from '@angular/core';
import { CELESTIAL_BODIES, PROFILE, TAGLINE } from '../../content/profile';
import { sound } from '../../lib/audio';
import { observeInView } from '../../lib/media';
import { ui } from '../../lib/store';
import { Copier } from '../os/apps';
import { GithubIcon, LinkedinIcon } from '../shared/brand-icons';
import { ICONS, Icon } from '../shared/icon';
import { Magnetic } from '../shared/magnetic';
import { Mark } from '../shared/mark';

/** Chapter 06 · The Next Chapter: the six worlds converge into the mark, then every way to get in touch. */
@Component({
  selector: 'app-next-chapter',
  imports: [Icon, GithubIcon, LinkedinIcon, Magnetic, Mark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" aria-labelledby="contact-title" class="relative overflow-hidden pt-24 md:pt-36">
      <div aria-hidden="true" class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(ellipse_at_50%_100%,rgb(149_101_255/0.22),transparent_60%)]"></div>
      <div class="container-x">
        <div #intro class="text-center">
          <p data-reveal class="eyebrow flex items-center justify-center gap-3">
            <span class="font-display text-[0.8rem] tracking-normal text-ink/60">06</span>
            <span class="h-px w-8 bg-gradient-to-r from-cyan to-transparent" aria-hidden="true"></span>
            The Next Chapter
          </p>

          <div class="relative mx-auto mt-10 aspect-square w-[min(72vw,22rem)]" aria-hidden="true">
            <div class="absolute inset-0 rounded-full border border-mist/10"></div>
            <div class="absolute inset-[14%] rounded-full border border-dashed border-electric/20" [style.animation]="reduced() ? null : 'spin-slow 50s linear infinite'"></div>
            @for (b of bodies; track b.id; let i = $index) {
              <span
                class="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                [style.left]="dotPos(i, 'x')"
                [style.top]="dotPos(i, 'y')"
                [style.background]="b.color"
                [style.box-shadow]="'0 0 18px 2px ' + b.color"
                [style.opacity]="play() ? 1 : 0"
                [style.transition]="'left 1.6s cubic-bezier(.16,1,.3,1) ' + i * 0.08 + 's, top 1.6s cubic-bezier(.16,1,.3,1) ' + i * 0.08 + 's, opacity .8s ' + i * 0.08 + 's'"
              ></span>
            }
            <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="34" fill="none" stroke="url(#conv)" stroke-width=".6" stroke-dasharray="214" [attr.stroke-dashoffset]="play() ? 0 : 214" style="transition: stroke-dashoffset 2.2s cubic-bezier(.16, 1, .3, 1) .4s" />
              <defs>
                <linearGradient id="conv"><stop offset="0" stop-color="#55E6F2" /><stop offset=".5" stop-color="#4D8DFF" /><stop offset="1" stop-color="#9565FF" /></linearGradient>
              </defs>
            </svg>
            <div class="absolute inset-0 grid place-items-center" [style.transform]="play() ? 'scale(1)' : 'scale(.6)'" [style.opacity]="play() ? 1 : 0" style="transition: transform 1.4s cubic-bezier(.16, 1, .3, 1) .9s, opacity 1s .9s">
              <div class="relative">
                <span class="absolute inset-[-40%] rounded-full bg-electric/25 blur-2xl"></span>
                <span class="relative block"><app-mark [size]="92" /></span>
              </div>
            </div>
          </div>

          <h2 id="contact-title" data-reveal class="mx-auto mt-10 max-w-5xl font-display text-[clamp(2.1rem,6.4vw,5.4rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
            Have an interesting challenge?
            <span class="text-gradient block">Let’s build something extraordinary.</span>
          </h2>
          <p data-reveal class="mx-auto mt-6 max-w-xl text-lg text-mist">I’m open to full-stack and software engineering roles and to collaborations on web platforms, APIs, data-heavy systems and practical AI products.</p>

          <div data-reveal class="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a appMagnetic [href]="'mailto:' + p.email" class="btn btn-primary !min-h-14 !px-7" data-cursor="Write" (click)="click()"><app-icon [icon]="I.Mail" [size]="17" /> {{ p.email }}</a>
            <button type="button" (click)="copier.copy(p.email)" class="btn !min-h-14" aria-label="Copy email address">
              <app-icon [icon]="copier.copied() ? I.Check : I.Copy" /> {{ copier.copied() ? 'Copied!' : 'Copy email' }}
            </button>
          </div>
        </div>

        <div class="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-[1fr_1.2fr]">
          <ul data-reveal class="grid gap-3">
            <li>
              <a [href]="p.socials[1]!.url" target="_blank" rel="noopener noreferrer" (click)="click()" class="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:!border-cyan/40" data-cursor="Open">
                <span class="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-ink transition group-hover:bg-gradient-to-br group-hover:from-cyan group-hover:to-violet group-hover:text-void"><app-linkedin-icon [size]="20" /></span>
                <span class="flex-1"><span class="block font-semibold">LinkedIn</span><span class="block text-xs text-mist">{{ p.socials[1]!.handle }}</span></span>
                <app-icon [icon]="I.ArrowUpRight" [size]="18" class="text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
              </a>
            </li>
            <li>
              <a [href]="p.socials[0]!.url" target="_blank" rel="noopener noreferrer" (click)="click()" class="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:!border-cyan/40" data-cursor="Open">
                <span class="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-ink transition group-hover:bg-gradient-to-br group-hover:from-cyan group-hover:to-violet group-hover:text-void"><app-github-icon [size]="20" /></span>
                <span class="flex-1"><span class="block font-semibold">GitHub</span><span class="block text-xs text-mist">{{ p.socials[0]!.handle }}</span></span>
                <app-icon [icon]="I.ArrowUpRight" [size]="18" class="text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
              </a>
            </li>
            <li>
              <a [href]="p.cvUrl" [attr.download]="p.cvFileName" (click)="click()" class="glass group flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:!border-cyan/40" data-cursor="Download">
                <span class="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-ink transition group-hover:bg-gradient-to-br group-hover:from-cyan group-hover:to-violet group-hover:text-void"><app-icon [icon]="I.Download" [size]="20" /></span>
                <span class="flex-1"><span class="block font-semibold">Download CV</span><span class="block text-xs text-mist">PDF · 1 page</span></span>
                <app-icon [icon]="I.ArrowUpRight" [size]="18" class="text-mist transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan" />
              </a>
            </li>
          </ul>

          <form data-reveal (submit)="send($event)" class="glass glow-border rounded-3xl p-6 sm:p-7" aria-labelledby="form-title">
            <h3 id="form-title" class="font-display text-lg font-semibold">Send a message</h3>
            <p class="mt-1 text-xs text-mist">Opens your email app with the message ready to send. Nothing is stored on this site.</p>
            <label class="mt-5 block">
              <span class="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Your name</span>
              <input [value]="name()" (input)="name.set($any($event.target).value)" autocomplete="name" class="w-full rounded-xl border border-mist/15 bg-void/60 px-3.5 py-3 text-sm outline-none transition focus:border-cyan/60" placeholder="Jane from Acme" />
            </label>
            <label class="mt-4 block">
              <span class="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">The challenge</span>
              <textarea [value]="message()" (input)="message.set($any($event.target).value)" required rows="4" class="w-full resize-none rounded-xl border border-mist/15 bg-void/60 px-3.5 py-3 text-sm outline-none transition focus:border-cyan/60" placeholder="What are you building, and where could a full-stack engineer help?"></textarea>
            </label>
            <button type="submit" class="btn btn-primary mt-5 w-full" data-cursor="Send"><app-icon [icon]="I.Send" /> Compose email</button>
          </form>
        </div>
      </div>

      <footer class="container-x mt-24 border-t border-mist/10 py-10">
        <div class="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div class="flex items-center gap-3">
            <app-mark [size]="30" />
            <div>
              <p class="font-display text-xs tracking-[0.25em]">MARIEM — THE DIGITAL FRONTIER</p>
              <p class="mt-1 font-mono text-[10px] tracking-[0.2em] text-mist uppercase">{{ tagline }}</p>
            </div>
          </div>
          <p class="text-xs text-dim">© {{ year }} {{ p.fullName }} · Built with Angular, Three.js, GSAP & Tailwind · Sound synthesized live in your browser</p>
          <button type="button" (click)="shortcuts()" class="inline-flex items-center gap-2 font-mono text-[11px] text-mist hover:text-ink"><app-icon [icon]="I.Keyboard" [size]="14" /> Shortcuts <kbd class="rounded border border-mist/25 px-1.5 text-cyan">?</kbd></button>
        </div>
      </footer>
    </section>
  `,
})
export class NextChapter {
  readonly reduced = input(false);
  protected readonly I = ICONS;
  protected readonly p = PROFILE;
  protected readonly tagline = TAGLINE;
  protected readonly bodies = CELESTIAL_BODIES;
  protected readonly year = new Date().getFullYear();
  protected readonly copier = new Copier();
  protected readonly play = signal(false);
  protected readonly name = signal('');
  protected readonly message = signal('');
  private readonly intro = viewChild.required<ElementRef<HTMLDivElement>>('intro');

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(observeInView(this.intro().nativeElement, '-15%', () => this.play.set(true))));
  }

  protected dotPos(i: number, axis: 'x' | 'y') {
    const a = (i / this.bodies.length) * Math.PI * 2 - Math.PI / 2;
    const r = this.play() ? 34 : 50;
    return `${50 + (axis === 'x' ? Math.cos(a) : Math.sin(a)) * r}%`;
  }

  protected click() {
    sound.click();
  }

  protected shortcuts() {
    ui.setShortcuts(true);
  }

  protected send(e: Event) {
    e.preventDefault();
    sound.click();
    const subject = this.name() ? `Hello from ${this.name()}` : 'An interesting challenge';
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(this.message())}`;
  }
}
