import type { NavItem, Profile } from './models';

export const PROFILE: Profile = {
  firstName: 'Mariem',
  fullName: 'Mariem Sameh',
  title: 'Software Engineer',
  location: 'Giza, Egypt',
  tagline:
    'Software Engineer building backend systems, REST APIs and full-stack web applications with C#, ASP.NET Core, FastAPI and Angular.',
  heroGreeting: 'Hi, I’m Mariem.',
  heroStatement: 'I build thoughtful software, from the API contract to the last pixel.',
  heroSupport:
    'Software Engineer focused on scalable backend systems and the applications built on top of them. I like clear data models and well-designed APIs, and I care about software that solves real problems for real people.',

  // TODO(Mariem): drop your photo at public/images/profile.webp (portrait, ~900×1100) and set:
  // photo: '/images/profile.webp',
  photo: null,
  photoAlt: 'Portrait of Mariem Sameh',

  cvUrl: '/cv/Mariem-Sameh-CV.pdf',
  cvFileName: 'Mariem-Sameh-CV.pdf',
  email: 'maryamsameh61@gmail.com',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: '@MariemSameh',
      url: 'https://github.com/MariemSameh',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/mariem-sameh',
      url: 'https://www.linkedin.com/in/mariem-sameh',
    },
  ],

  /** Deployed URL, used for canonical + Open Graph tags. */
  siteUrl: 'https://mariemsameh.github.io',
};

/** The JSON "response" shown in the hero's API card. Keys render in this order. */
export const HERO_API_RESPONSE = {
  endpoint: 'GET /api/engineers/mariem',
  body: {
    role: 'Software Engineer',
    focus: ['Backend', 'APIs', 'Full-stack'],
    stack: ['C#', '.NET', 'FastAPI', 'Angular'],
    exploring: 'AI-powered apps',
  },
  pipeline: ['Client', 'API', 'Service', 'Data'],
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Work' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];
