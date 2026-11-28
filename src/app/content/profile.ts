import type { CelestialBody, Chapter, Profile } from './types';

/** Source: CV (public/cv/Mariem-Sameh-CV.pdf). */
export const PROFILE: Profile = {
  fullName: 'Mariem Sameh Salah',
  shortName: 'Mariem Sameh',
  title: 'Software Engineer',
  specialty: 'Full-Stack Development',
  location: 'Giza, Egypt',
  phone: '+201151977795',
  email: 'maryamsameh61@gmail.com',
  currently: 'Software Engineer at STONE Middle East',
  summary:
    'Software Engineer experienced in developing full-stack web applications, REST APIs, and AI-integrated products. Hands-on experience with backend services, database-driven systems, frontend integration, and third-party services using C#, ASP.NET Core, and Angular. Interested in building reliable software products and practical AI-powered solutions.',
  intro:
    'I build products end to end: the data model, the API, and the Angular interface people use, plus everything that has to stay true underneath it: authentication, payments, permissions, real-time updates, and increasingly the AI layer on top.',
  photo: {
    src: '/images/mariem-1100.webp',
    srcSmall: '/images/mariem-640.webp',
    alt: 'Mariem Sameh smiling, wearing a white hijab and a black blazer, in front of a blue glass building',
  },
  cvUrl: '/cv/Mariem-Sameh-CV.pdf',
  cvFileName: 'Mariem-Sameh-Salah-CV.pdf',
  socials: [
    { id: 'github', label: 'GitHub', handle: 'github.com/MariemSameh', url: 'https://github.com/MariemSameh' },
    { id: 'linkedin', label: 'LinkedIn', handle: 'linkedin.com/in/mariem-sameh', url: 'https://www.linkedin.com/in/mariem-sameh' },
    { id: 'email', label: 'Email', handle: 'maryamsameh61@gmail.com', url: 'mailto:maryamsameh61@gmail.com' },
  ],
  siteUrl: 'https://mariemsameh.github.io',
  languages: [
    { name: 'Arabic', level: 'Native proficiency' },
    { name: 'English', level: 'Professional working proficiency' },
  ],
  personalSkills: ['Communication', 'Teamwork & Collaboration', 'Problem-Solving', 'Time Management', 'Adaptability'],
};

export const TAGLINE = 'Beyond Code. Into Creation.';

export const CHAPTERS: readonly Chapter[] = [
  { id: 'portal', number: '01', title: 'The Portal', short: 'Portal' },
  { id: 'universe', number: '02', title: 'The Universe', short: 'Universe' },
  { id: 'os', number: '03', title: 'The Developer OS', short: 'OS' },
  { id: 'lab', number: '04', title: 'The Engineering Lab', short: 'Lab' },
  { id: 'galaxy', number: '05', title: 'Project Galaxy', short: 'Projects' },
  { id: 'contact', number: '06', title: 'The Next Chapter', short: 'Contact' },
];

/** Every body in the universe opens real content: an OS window or a chapter. */
export const CELESTIAL_BODIES: readonly CelestialBody[] = [
  { id: 'about', label: 'About Me', caption: 'Who is behind the code', target: 'os:profile', color: '#55E6F2', kind: 'ice' },
  { id: 'skills', label: 'Technical Skills', caption: 'The technology constellation', target: 'lab:constellation', color: '#4D8DFF', kind: 'crystal' },
  { id: 'projects', label: 'Projects', caption: 'Enter the project galaxy', target: 'galaxy', color: '#9565FF', kind: 'ringed' },
  { id: 'experience', label: 'Experience', caption: 'Where I build today', target: 'os:experience', color: '#7FA8FF', kind: 'gas' },
  { id: 'education', label: 'Education', caption: 'Foundations & training', target: 'os:education', color: '#B79BFF', kind: 'rocky' },
  { id: 'contact', label: 'Contact', caption: 'Open a channel', target: 'contact', color: '#8FF3FA', kind: 'pulsar' },
];
