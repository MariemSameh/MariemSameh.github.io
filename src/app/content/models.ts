import type { LucideIconData } from '@lucide/angular';

/**
 * Content models for the whole site. Every visible piece of text lives in
 * `src/app/content/*.ts` and is typed here; components stay presentation-only.
 *
 * Sources of truth: the CV for experience, the GitHub repositories for project details.
 */

export type MaybeUrl = string | null;

export interface SocialLink {
  readonly id: 'github' | 'linkedin';
  readonly label: string;
  readonly handle: string;
  readonly url: string;
}

export interface Profile {
  readonly firstName: string;
  readonly lastName: string;
  readonly fullName: string;
  readonly title: string;
  readonly location: string;
  readonly currently: string;
  readonly tagline: string;
  /** Hero headline, split into lines. The `em` line is set in italic accent. */
  readonly headline: readonly { readonly text: string; readonly em?: boolean }[];
  readonly intro: string;
  readonly photo: { readonly src: string; readonly srcSmall: string; readonly close: string; readonly alt: string };
  readonly cvUrl: string;
  readonly cvFileName: string;
  readonly email: string;
  readonly socials: readonly SocialLink[];
  readonly siteUrl: string;
}

export interface NavItem {
  readonly id: string;
  readonly label: string;
}

/** Visual identity of a project: drives backgrounds, accents and text colours. */
export interface ProjectTheme {
  /** Scene background. */
  readonly bg: string;
  /** Main text colour on that background. */
  readonly ink: string;
  /** Muted text colour on that background. */
  readonly muted: string;
  /** Accent colour, plus its RGB triplet for alpha mixing. */
  readonly accent: string;
  readonly accentRgb: string;
  /** Whether the scene is light (paper) or dark. */
  readonly tone: 'light' | 'dark';
}

export interface Fact {
  readonly value: string;
  readonly label: string;
}

export interface GalleryItem {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly kind: 'desktop' | 'mobile' | 'diagram';
  readonly width: number;
  readonly height: number;
}

export interface ArchitectureLayer {
  readonly name: string;
  readonly items: readonly string[];
}

export interface Decision {
  readonly title: string;
  readonly body: string;
}

export interface Project {
  readonly slug: string;
  readonly index: string;
  readonly name: string;
  readonly kicker: string;
  /** One-line, specific description used in the showcase headline. */
  readonly tagline: string;
  readonly summary: string;
  readonly category: 'Personal project' | 'Graduation project' | 'Team project';
  readonly role: string;
  readonly period: string;
  readonly team?: string;
  readonly icon: LucideIconData;
  readonly theme: ProjectTheme;
  readonly facts: readonly Fact[];
  readonly problem: string;
  readonly solution: string;
  readonly features: readonly string[];
  readonly contributions: readonly string[];
  readonly architecture: readonly ArchitectureLayer[];
  readonly decisions: readonly Decision[];
  readonly gallery: readonly GalleryItem[];
  /** Technology names; also feed the expertise map (keep names consistent with skills.ts). */
  readonly stack: readonly string[];
  readonly repoUrl: MaybeUrl;
  readonly liveUrl: MaybeUrl;
  readonly sourceNote?: string;
}

/** Professional products worked on as an employee. Public information only. */
export interface ProfessionalProduct {
  readonly name: string;
  readonly kind: string;
  readonly url: MaybeUrl;
  readonly contribution: string;
  readonly stack: readonly string[];
}

export interface SideProject {
  readonly name: string;
  readonly context: string;
  readonly description: string;
  readonly stack: readonly string[];
  readonly repoUrl: MaybeUrl;
  readonly liveUrl: MaybeUrl;
}

export interface TimelineEntry {
  readonly id: string;
  readonly role: string;
  readonly organization: string;
  readonly period: string;
  readonly summary: string;
  readonly points: readonly string[];
  readonly tags: readonly string[];
}

export interface EducationEntry {
  readonly kind: 'degree' | 'certificate';
  readonly title: string;
  readonly institution: string;
  readonly period: string;
  readonly detail: string;
  readonly projectSlug?: string;
}

export interface SkillLayer {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  readonly skills: readonly string[];
}

export interface Principle {
  readonly title: string;
  readonly body: string;
}

export interface AboutContent {
  readonly lead: string;
  readonly paragraphs: readonly string[];
  readonly principles: readonly Principle[];
  readonly facts: readonly Fact[];
}
