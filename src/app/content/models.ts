import type { LucideIconData } from '@lucide/angular';
import type { BrandMarkKey } from '../core/icons/brand-marks';

/**
 * Content models for the whole site.
 * Every visible piece of text lives in `src/app/content/*.ts` and is typed here,
 * so components stay presentation-only.
 */

/** A link that may not exist yet. `null` renders an honest "coming soon" state. */
export type MaybeUrl = string | null;

export interface SocialLink {
  readonly id: 'github' | 'linkedin' | 'email';
  readonly label: string;
  /** Short handle shown next to the label, e.g. "@MariemSameh". */
  readonly handle: string;
  readonly url: string;
}

export interface Profile {
  readonly firstName: string;
  readonly fullName: string;
  readonly title: string;
  readonly location: string;
  /** Short line used in SEO description / meta tags. */
  readonly tagline: string;
  readonly heroGreeting: string;
  readonly heroStatement: string;
  readonly heroSupport: string;
  /** Path under /public, or null to show the monogram fallback. */
  readonly photo: string | null;
  readonly photoAlt: string;
  readonly cvUrl: string;
  readonly cvFileName: string;
  readonly email: string;
  readonly socials: readonly SocialLink[];
  /** Absolute production URL, used for canonical + Open Graph tags. */
  readonly siteUrl: string;
}

export interface NavItem {
  readonly id: string;
  readonly label: string;
}

/** Technology chip. Uses a brand mark when available, otherwise a monogram. */
export interface Tech {
  readonly name: string;
  readonly brand?: BrandMarkKey;
  /** Fallback 1–3 letter monogram, e.g. "C#". */
  readonly monogram?: string;
}

export interface SkillGroup {
  readonly id: string;
  readonly title: string;
  readonly caption: string;
  readonly icon: LucideIconData;
  readonly items: readonly Tech[];
  /** Layout hint for the bento grid. */
  readonly span: 'wide' | 'tall' | 'regular' | 'full';
}

export type Accent = 'brass' | 'tide' | 'coral' | 'sky';

export interface ArchitectureLayer {
  readonly name: string;
  readonly detail: string;
}

export interface ProjectScreenshot {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface Project {
  readonly slug: string;
  readonly name: string;
  readonly kicker: string;
  readonly summary: string;
  readonly accent: Accent;
  readonly icon: LucideIconData;
  readonly year: string | null;
  readonly role: string;
  readonly context: string;
  readonly stack: readonly Tech[];
  readonly features: readonly string[];
  readonly problem: string;
  readonly solution: string;
  readonly contributions: readonly string[];
  /** Ordered top → bottom (closest to the user first). Empty = section hidden. */
  readonly architecture: readonly ArchitectureLayer[];
  /** Challenges & decisions. Empty = an explicit "notes coming soon" state is shown. */
  readonly decisions: readonly { readonly title: string; readonly body: string }[];
  /** Thumbnail for the card. null = generated cover art. */
  readonly thumbnail: string | null;
  readonly screenshots: readonly ProjectScreenshot[];
  readonly repoUrl: MaybeUrl;
  readonly liveUrl: MaybeUrl;
  readonly highlight?: string;
}

export interface TimelineEntry {
  readonly id: string;
  readonly kind: 'work' | 'training' | 'education';
  readonly role: string;
  readonly organization: string;
  readonly period: string;
  readonly location?: string;
  readonly summary: string;
  readonly points: readonly string[];
  readonly tags: readonly string[];
  /** Optional related project slug to link to. */
  readonly projectSlug?: string;
}

export interface Principle {
  readonly icon: LucideIconData;
  readonly title: string;
  readonly body: string;
}

export interface AboutContent {
  readonly lead: string;
  readonly paragraphs: readonly string[];
  readonly principles: readonly Principle[];
  readonly exploring: readonly string[];
  readonly facts: readonly { readonly label: string; readonly value: string }[];
}
