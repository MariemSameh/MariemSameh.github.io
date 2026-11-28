import { lucideLegacyIcon, type LucideIconData } from '@lucide/angular';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Utensils,
} from 'lucide';

/**
 * Every Lucide icon the site uses, registered once.
 * Icons render through <svg [lucideIcon]> (one shared template), which keeps
 * the bundle small; per-icon components would each compile their own template.
 * To use a new icon: import it from 'lucide' and add it here.
 */
export const ICONS = {
  ArrowDown: lucideLegacyIcon('arrow-down', ArrowDown),
  ArrowLeft: lucideLegacyIcon('arrow-left', ArrowLeft),
  ArrowRight: lucideLegacyIcon('arrow-right', ArrowRight),
  ArrowUpRight: lucideLegacyIcon('arrow-up-right', ArrowUpRight),
  BedDouble: lucideLegacyIcon('bed-double', BedDouble),
  BookOpen: lucideLegacyIcon('book-open', BookOpen),
  Check: lucideLegacyIcon('check', Check),
  Copy: lucideLegacyIcon('copy', Copy),
  Download: lucideLegacyIcon('download', Download),
  ExternalLink: lucideLegacyIcon('external-link', ExternalLink),
  Mail: lucideLegacyIcon('mail', Mail),
  Utensils: lucideLegacyIcon('utensils', Utensils),
} satisfies Record<string, LucideIconData>;
