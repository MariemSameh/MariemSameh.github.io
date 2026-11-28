import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from '../../content/experience';
import { PROFILE } from '../../content/profile';
import { PROJECTS } from '../../content/projects';
import { PROFESSIONAL_PRODUCTS, SIDE_PROJECTS } from '../../content/work';
import { sound } from '../../lib/audio';
import { navigate } from '../../lib/navigate';
import { ui, type OsAppId } from '../../lib/store';
import { GithubIcon, LinkedinIcon } from '../shared/brand-icons';
import { ICONS, Icon } from '../shared/icon';
import type { IconNode } from 'lucide';

/** Clipboard helper with a short "Copied" state. */
export class Copier {
  readonly copied = signal<string | null>(null);
  async copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(text);
      sound.click();
      window.setTimeout(() => this.copied.set(null), 1800);
    } catch {
      /* clipboard blocked: the visible mailto link still works */
    }
  }
}

const SECTION_TITLE = 'mb-3 font-mono text-[10px] tracking-[0.24em] text-cyan uppercase';

@Component({
  selector: 'app-profile-app',
  imports: [Icon, GithubIcon, LinkedinIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-6 sm:grid-cols-[10rem_1fr]">
      <img [src]="p.photo.srcSmall" [alt]="p.photo.alt" width="640" height="800" loading="lazy" class="aspect-[4/5] w-32 rounded-2xl object-cover ring-1 ring-mist/15 sm:w-full" />
      <div>
        <p class="font-mono text-[10px] tracking-[0.24em] text-mist uppercase">user · {{ p.location }}</p>
        <h3 class="mt-1 font-display text-2xl font-semibold">{{ p.fullName }}</h3>
        <p class="mt-1 text-cyan">{{ p.title }} · {{ p.specialty }}</p>
        <p class="mt-4 text-sm leading-relaxed text-mist">{{ p.summary }}</p>
        <section class="mt-6">
          <h3 [class]="st">Languages</h3>
          <ul class="flex flex-wrap gap-2">
            @for (l of p.languages; track l.name) {
              <li class="chip"><span class="text-ink">{{ l.name }}</span> {{ l.level }}</li>
            }
          </ul>
        </section>
        <section class="mt-6">
          <h3 [class]="st">Personal skills</h3>
          <ul class="flex flex-wrap gap-2">
            @for (s of p.personalSkills; track s) {
              <li class="chip">{{ s }}</li>
            }
          </ul>
        </section>
        <div class="mt-6 flex flex-wrap gap-2">
          <a [href]="p.socials[0]!.url" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs"><app-github-icon [size]="14" /> GitHub</a>
          <a [href]="p.socials[1]!.url" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs"><app-linkedin-icon [size]="14" /> LinkedIn</a>
          <button type="button" class="btn !min-h-9 !px-3.5 !text-xs" (click)="openExperience()"><app-icon [icon]="I.Briefcase" [size]="14" /> EXPERIENCE.exe</button>
        </div>
      </div>
    </div>
  `,
})
export class ProfileApp {
  protected readonly p = PROFILE;
  protected readonly I = ICONS;
  protected readonly st = SECTION_TITLE;
  protected openExperience() {
    ui.openApp('experience');
  }
}

@Component({
  selector: 'app-projects-app',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h3 [class]="st">Featured · case studies</h3>
      <ul class="space-y-2.5">
        @for (p of projects; track p.slug) {
          <li class="rounded-2xl border border-mist/10 bg-void/40 p-4">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-mono text-[10px] tracking-[0.2em] uppercase" [style.color]="p.theme.accent">{{ p.index }} · {{ p.kicker }}</p>
                <h4 class="mt-1 font-display text-base font-semibold">{{ p.name }}</h4>
                <p class="mt-1 text-sm text-mist">{{ p.tagline }}</p>
              </div>
              <button type="button" (click)="open(p.slug)" class="btn !min-h-9 shrink-0 !px-3.5 !text-xs">Case study <app-icon [icon]="I.ExternalLink" [size]="13" /></button>
            </div>
          </li>
        }
      </ul>
    </section>
    <section class="mt-6">
      <h3 [class]="st">Professional · STONE Middle East</h3>
      <ul class="grid gap-2 sm:grid-cols-2">
        @for (p of products; track p.name) {
          <li class="rounded-xl border border-mist/10 p-3">
            <p class="text-sm font-semibold">
              @if (p.url) {
                <a [href]="p.url" target="_blank" rel="noopener noreferrer" class="hover:text-cyan">{{ p.name }} <app-icon [icon]="I.ExternalLink" [size]="11" /></a>
              } @else {
                {{ p.name }}
              }
            </p>
            <p class="text-xs text-mist">{{ p.kind }}</p>
          </li>
        }
      </ul>
    </section>
    <section class="mt-6">
      <h3 [class]="st">Training & team projects</h3>
      <ul class="grid gap-2 sm:grid-cols-2">
        @for (p of side; track p.name) {
          <li class="rounded-xl border border-mist/10 p-3">
            <p class="text-sm font-semibold">{{ p.name }}</p>
            <p class="text-xs text-mist">{{ p.context }}</p>
          </li>
        }
      </ul>
    </section>
    <button type="button" class="btn btn-primary mt-6 !min-h-10 !text-xs" (click)="galaxy()"><app-icon [icon]="I.Sparkles" [size]="14" /> Enter the Project Galaxy</button>
  `,
})
export class ProjectsApp {
  protected readonly I = ICONS;
  protected readonly st = SECTION_TITLE;
  protected readonly projects = PROJECTS;
  protected readonly products = PROFESSIONAL_PRODUCTS;
  protected readonly side = SIDE_PROJECTS;
  protected open(slug: string) {
    sound.open();
    ui.openCaseStudy(slug);
  }
  protected galaxy() {
    navigate('galaxy');
  }
}

@Component({
  selector: 'app-skills-app',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="mb-5 text-sm text-mist">Technologies from my CV and the repositories I built. No made-up percentages: open the constellation to see where each one is used.</p>
    <div class="grid gap-4 sm:grid-cols-2">
      @for (g of groups; track g.id) {
        <div class="rounded-2xl border border-mist/10 bg-void/40 p-4">
          <p class="text-sm font-semibold">{{ g.name }}</p>
          <p class="mb-3 text-xs text-mist">{{ g.caption }}</p>
          <ul class="flex flex-wrap gap-1.5">
            @for (s of g.skills; track s) {
              <li class="chip !text-[11px]">{{ s }}</li>
            }
          </ul>
        </div>
      }
    </div>
    <button type="button" class="btn btn-primary mt-6 !min-h-10 !text-xs" (click)="constellation()"><app-icon [icon]="I.Network" [size]="14" /> Open the technology constellation</button>
  `,
})
export class SkillsApp {
  protected readonly I = ICONS;
  protected readonly groups = SKILL_GROUPS;
  protected constellation() {
    navigate('lab:constellation');
  }
}

@Component({
  selector: 'app-experience-app',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="relative space-y-7 border-l border-mist/15 pl-6">
      @for (e of items; track e.id) {
        <li class="relative">
          <span class="absolute top-1.5 -left-[1.95rem] h-3 w-3 rounded-full border-2 border-void bg-cyan shadow-[0_0_12px_#55E6F2]" aria-hidden="true"></span>
          <p class="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">{{ e.period }}</p>
          <h3 class="mt-1 font-display text-lg font-semibold">{{ e.role }}</h3>
          <p class="text-sm text-ink/80">{{ e.organization }} · <span class="text-mist">{{ e.kind === 'work' ? 'Full-time' : 'Professional training' }}</span></p>
          <p class="mt-3 text-sm text-mist">{{ e.summary }}</p>
          <ul class="mt-3 space-y-2">
            @for (pt of e.points; track pt) {
              <li class="flex gap-2.5 text-sm leading-relaxed"><span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-violet" aria-hidden="true"></span>{{ pt }}</li>
            }
          </ul>
          <ul class="mt-3 flex flex-wrap gap-1.5">
            @for (t of e.tags; track t) {
              <li class="chip !text-[10px]">{{ t }}</li>
            }
          </ul>
        </li>
      }
    </ol>
  `,
})
export class ExperienceApp {
  protected readonly items = EXPERIENCE;
}

@Component({
  selector: 'app-education-app',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="space-y-4">
      @for (e of items; track e.title) {
        <li class="rounded-2xl border border-mist/10 bg-void/40 p-5">
          <p class="font-mono text-[10px] tracking-[0.22em] text-cyan uppercase">{{ e.kind === 'degree' ? 'Degree' : 'Certificate' }} · {{ e.period }}</p>
          <h3 class="mt-1.5 font-display text-lg font-semibold">{{ e.title }}</h3>
          <p class="text-sm text-ink/80">{{ e.institution }}</p>
          <ul class="mt-3 space-y-1.5">
            @for (pt of e.points; track pt) {
              <li class="flex gap-2.5 text-sm text-mist"><span class="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden="true"></span>{{ pt }}</li>
            }
          </ul>
          @if (e.kind === 'degree') {
            <button type="button" class="btn mt-4 !min-h-9 !px-3.5 !text-xs" (click)="wajbah()">Open the Wajbaah case study</button>
          }
        </li>
      }
    </ul>
  `,
})
export class EducationApp {
  protected readonly items = EDUCATION;
  protected wajbah() {
    ui.openCaseStudy('wajbah');
  }
}

@Component({
  selector: 'app-resume-app',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex h-full flex-col' },
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="font-mono text-[10px] tracking-[0.22em] text-mist uppercase">PDF · 1 page</p>
        <p class="font-semibold">{{ p.cvFileName }}</p>
      </div>
      <div class="flex gap-2">
        <a [href]="p.cvUrl" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs">Open <app-icon [icon]="I.ExternalLink" [size]="13" /></a>
        <a [href]="p.cvUrl" [attr.download]="p.cvFileName" class="btn btn-primary !min-h-9 !px-3.5 !text-xs" (click)="click()"><app-icon [icon]="I.Download" [size]="13" /> Download</a>
      </div>
    </div>
    <div class="relative min-h-[22rem] flex-1 overflow-hidden rounded-xl border border-mist/10 bg-white/95">
      <object [data]="pdfUrl" type="application/pdf" class="absolute inset-0 h-full w-full" aria-label="Preview of Mariem Sameh's CV">
        <div class="grid h-full place-items-center bg-deep p-6 text-center text-sm text-mist">
          <p>Your browser can’t preview PDFs inline.<br /><a class="text-cyan underline" [href]="p.cvUrl" [attr.download]="p.cvFileName">Download the CV</a> instead.</p>
        </div>
      </object>
    </div>
  `,
})
export class ResumeApp {
  protected readonly p = PROFILE;
  // A constant path to our own CV file (never user input), so it is safe to trust for <object>.
  protected readonly pdfUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(`${PROFILE.cvUrl}#view=FitH&toolbar=0`);
  protected readonly I = ICONS;
  protected click() {
    sound.click();
  }
}

@Component({
  selector: 'app-contact-app',
  imports: [Icon, GithubIcon, LinkedinIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center gap-2 rounded-2xl border border-mist/10 bg-void/40 p-3">
        <app-icon [icon]="I.Mail" class="text-cyan" />
        <a [href]="'mailto:' + p.email" class="text-sm font-semibold hover:text-cyan">{{ p.email }}</a>
        <button type="button" (click)="copier.copy(p.email)" class="chip ml-auto hover:text-ink" aria-label="Copy email address">
          <app-icon [icon]="copier.copied() ? I.Check : I.Copy" [size]="12" /> {{ copier.copied() ? 'Copied' : 'Copy' }}
        </button>
      </div>
      <form class="space-y-3" (submit)="send($event)">
        <label class="block">
          <span class="mb-1 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Subject</span>
          <input [value]="subject()" (input)="subject.set($any($event.target).value)" class="w-full rounded-xl border border-mist/15 bg-void/60 px-3 py-2.5 text-sm outline-none focus:border-cyan/60" placeholder="An interesting challenge" />
        </label>
        <label class="block">
          <span class="mb-1 block font-mono text-[10px] tracking-[0.2em] text-mist uppercase">Message</span>
          <textarea [value]="message()" (input)="message.set($any($event.target).value)" rows="4" class="w-full resize-none rounded-xl border border-mist/15 bg-void/60 px-3 py-2.5 text-sm outline-none focus:border-cyan/60" placeholder="Tell me about the role or the project…"></textarea>
        </label>
        <button type="submit" class="btn btn-primary !min-h-10 !text-xs"><app-icon [icon]="I.Send" [size]="14" /> Compose in your mail app</button>
      </form>
      <div class="flex flex-wrap gap-2">
        <a [href]="p.socials[1]!.url" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs"><app-linkedin-icon [size]="14" /> LinkedIn</a>
        <a [href]="p.socials[0]!.url" target="_blank" rel="noopener noreferrer" class="btn !min-h-9 !px-3.5 !text-xs"><app-github-icon [size]="14" /> GitHub</a>
      </div>
    </div>
  `,
})
export class ContactApp {
  protected readonly p = PROFILE;
  protected readonly I = ICONS;
  protected readonly copier = new Copier();
  protected readonly subject = signal('');
  protected readonly message = signal('');
  protected send(e: Event) {
    e.preventDefault();
    sound.click();
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(this.subject() || 'Hello Mariem')}&body=${encodeURIComponent(this.message())}`;
  }
}

export interface AppDef {
  id: OsAppId;
  title: string;
  icon: IconNode;
  gradient: string;
  width: number;
  height: number;
}

export const APPS: readonly AppDef[] = [
  { id: 'profile', title: 'PROFILE.exe', icon: ICONS.UserRound, gradient: 'from-cyan to-electric', width: 620, height: 520 },
  { id: 'projects', title: 'PROJECTS.exe', icon: ICONS.FolderGit2, gradient: 'from-violet to-electric', width: 640, height: 560 },
  { id: 'skills', title: 'SKILLS.exe', icon: ICONS.Network, gradient: 'from-electric to-violet', width: 620, height: 520 },
  { id: 'experience', title: 'EXPERIENCE.exe', icon: ICONS.Briefcase, gradient: 'from-[#7FA8FF] to-violet', width: 640, height: 560 },
  { id: 'education', title: 'EDUCATION.exe', icon: ICONS.GraduationCap, gradient: 'from-[#B79BFF] to-electric', width: 560, height: 480 },
  { id: 'resume', title: 'RESUME.pdf', icon: ICONS.FileText, gradient: 'from-[#F4F6FF] to-[#A6B2CC]', width: 600, height: 600 },
  { id: 'contact', title: 'CONTACT.exe', icon: ICONS.Mail, gradient: 'from-[#8FF3FA] to-cyan', width: 480, height: 520 },
  { id: 'terminal', title: 'TERMINAL.exe', icon: ICONS.TerminalSquare, gradient: 'from-[#1d2a4a] to-[#0b1222]', width: 640, height: 440 },
];

export const appById = (id: OsAppId) => APPS.find((a) => a.id === id)!;
