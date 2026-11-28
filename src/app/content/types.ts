/**
 * Content model for the whole site. Every visible fact lives in `src/content/*`;
 * components are presentation only.
 *
 * Sources of truth: the CV (public/cv) for experience, education and skills;
 * each GitHub repository (README, docs, source) for project details.
 */

export type MaybeUrl = string | null;

export interface SocialLink {
  readonly id: 'github' | 'linkedin' | 'email';
  readonly label: string;
  readonly handle: string;
  readonly url: string;
}

export interface Profile {
  readonly fullName: string;
  readonly shortName: string;
  readonly title: string;
  readonly specialty: string;
  readonly location: string;
  readonly phone: string;
  readonly email: string;
  readonly currently: string;
  readonly summary: string;
  readonly intro: string;
  readonly photo: { readonly src: string; readonly srcSmall: string; readonly alt: string };
  readonly cvUrl: string;
  readonly cvFileName: string;
  readonly socials: readonly SocialLink[];
  readonly siteUrl: string;
  readonly languages: readonly { readonly name: string; readonly level: string }[];
  readonly personalSkills: readonly string[];
}

export type ChapterId = 'portal' | 'universe' | 'os' | 'lab' | 'galaxy' | 'contact';

export interface Chapter {
  readonly id: ChapterId;
  readonly number: string;
  readonly title: string;
  readonly short: string;
}

/** A destination in the 3D universe; `target` is the DOM id it navigates to. */
export interface CelestialBody {
  readonly id: 'about' | 'skills' | 'projects' | 'experience' | 'education' | 'contact';
  readonly label: string;
  readonly caption: string;
  readonly target: string;
  readonly color: string;
  readonly kind: 'rocky' | 'ringed' | 'gas' | 'crystal' | 'ice' | 'pulsar';
}

export interface TimelineEntry {
  readonly id: string;
  readonly role: string;
  readonly organization: string;
  readonly period: string;
  readonly kind: 'work' | 'training';
  readonly summary: string;
  readonly points: readonly string[];
  readonly tags: readonly string[];
}

export interface EducationEntry {
  readonly kind: 'degree' | 'certificate';
  readonly title: string;
  readonly institution: string;
  readonly period: string;
  readonly points: readonly string[];
}

export interface SkillGroup {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  readonly skills: readonly string[];
}

export interface ArchitectureLayer {
  readonly name: string;
  readonly items: readonly string[];
}

export interface Decision {
  readonly title: string;
  readonly body: string;
}

export interface GalleryItem {
  readonly src: string;
  readonly alt: string;
  readonly caption: string;
  readonly kind: 'desktop' | 'mobile' | 'diagram';
  readonly width: number;
  readonly height: number;
}

/** Visual identity of one project world. */
export interface ProjectTheme {
  readonly accent: string;
  readonly accent2: string;
  readonly glow: string;
  /** Short name of the world's motif, rendered as an SVG emblem. */
  readonly motif: 'commerce' | 'verses' | 'kitchen' | 'pharmacy';
}

export interface Project {
  readonly slug: string;
  readonly index: string;
  readonly name: string;
  readonly nativeName?: string;
  readonly kicker: string;
  readonly tagline: string;
  readonly summary: string;
  readonly category: 'Personal project' | 'Graduation project';
  readonly role: string;
  readonly period: string;
  readonly team?: string;
  readonly inCv: boolean;
  readonly theme: ProjectTheme;
  readonly facts: readonly { readonly value: string; readonly label: string }[];
  readonly problem: string;
  readonly solution: string;
  readonly features: readonly string[];
  readonly contributions: readonly string[];
  readonly architecture: readonly ArchitectureLayer[];
  readonly decisions: readonly Decision[];
  readonly gallery: readonly GalleryItem[];
  readonly stack: readonly string[];
  readonly repoUrl: MaybeUrl;
  /** Shown when the repository exists but cannot be linked (private / team-hosted). */
  readonly repoNote?: string;
  /** Separate frontend repository, when the project has one. */
  readonly frontendRepoUrl?: string;
  readonly liveUrl: MaybeUrl;
  readonly sourceNote?: string;
}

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

/* ───────────── Engineering lab ───────────── */

export interface ArchLayerDetail {
  readonly id: string;
  readonly name: string;
  readonly tech: string;
  readonly responsibility: string;
  readonly components: readonly string[];
  readonly rules: readonly string[];
}

export interface ArchitectureModel {
  readonly projectSlug: string;
  readonly title: string;
  readonly caption: string;
  readonly layers: readonly ArchLayerDetail[];
  /** A real request traced through the layers, one step per layer id. */
  readonly trace: { readonly title: string; readonly steps: readonly { readonly layer: string; readonly text: string }[] };
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiEndpoint {
  readonly id: string;
  readonly projectSlug: string;
  readonly method: HttpMethod;
  readonly path: string;
  readonly access: string;
  readonly summary: string;
  readonly request?: { readonly headers?: readonly string[]; readonly contentType?: string; readonly body?: string; readonly query?: string };
  readonly responses: readonly { readonly status: number; readonly label: string; readonly body: string }[];
  /** Everything about the endpoint (method, path, rules) is verified; bodies use illustrative values. */
  readonly note?: string;
}

export interface DbField {
  readonly name: string;
  readonly type: string;
  readonly key?: 'PK' | 'FK' | 'UK' | 'PK, FK';
  readonly note?: string;
}

export interface DbEntity {
  readonly id: string;
  readonly name: string;
  readonly group: string;
  readonly fields: readonly DbField[];
  /** Position on a 100 x 100 grid for the diagram. */
  readonly x: number;
  readonly y: number;
  readonly store?: string;
}

export interface DbRelation {
  readonly from: string;
  readonly to: string;
  readonly cardinality: '1:N' | '1:1' | 'N:M' | '0..1:N';
  readonly label: string;
}

export interface DbSchema {
  readonly projectSlug: string;
  readonly title: string;
  readonly caption: string;
  readonly source: string;
  readonly entities: readonly DbEntity[];
  readonly relations: readonly DbRelation[];
}

export interface TechNode {
  readonly id: string;
  readonly label: string;
  readonly group: 'language' | 'backend' | 'data' | 'frontend' | 'ai' | 'practice' | 'tooling';
  readonly role: string;
}
