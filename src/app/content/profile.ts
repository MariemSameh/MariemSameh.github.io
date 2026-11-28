import type { NavItem, Profile } from './models';

export const PROFILE: Profile = {
  firstName: 'Mariem',
  lastName: 'Sameh',
  fullName: 'Mariem Sameh',
  title: 'Software Engineer',
  location: 'Giza, Egypt',
  currently: 'Software Engineer at STONE Middle East',
  tagline:
    'Software Engineer building backend systems, REST APIs, full-stack web applications and AI-powered products with ASP.NET Core, FastAPI and Angular.',
  headline: [{ text: 'From schema' }, { text: 'to screen.', em: true }],
  intro:
    'I design the data model, build the API, ship the Angular interface, and increasingly add the AI layer on top. Today that means production trade and talent platforms; after hours, a bilingual commerce system and an AI tool for studying the Quran.',
  photo: {
    src: '/images/mariem-1100.webp',
    srcSmall: '/images/mariem-640.webp',
    close: '/images/mariem-close.webp',
    alt: 'Mariem Sameh smiling in a white hijab and black blazer, in front of a glass building',
  },
  cvUrl: '/cv/Mariem-Sameh-CV.pdf',
  cvFileName: 'Mariem-Sameh-CV.pdf',
  email: 'maryamsameh61@gmail.com',
  socials: [
    { id: 'github', label: 'GitHub', handle: '@MariemSameh', url: 'https://github.com/MariemSameh' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'in/mariem-sameh', url: 'https://www.linkedin.com/in/mariem-sameh' },
  ],
  siteUrl: 'https://mariemsameh.github.io',
};

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'expertise', label: 'Expertise' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];
