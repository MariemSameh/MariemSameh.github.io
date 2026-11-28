import type { ProfessionalProduct, SideProject } from './models';

/**
 * Products worked on as an engineer at STONE Middle East (from the CV).
 * Public information only: no internal details, metrics or screenshots.
 */
export const PROFESSIONAL_PRODUCTS: readonly ProfessionalProduct[] = [
  {
    name: 'EXBY.eg',
    kind: 'B2B export–import TradeTech platform',
    url: 'https://exby.eg/',
    contribution:
      'Building the exporter module end to end: FastAPI APIs and an Angular dashboard for products, orders, RFQs, analytics and shipping.',
    stack: ['FastAPI', 'Angular', 'REST APIs'],
  },
  {
    name: '@Job',
    kind: 'Talent marketplace',
    url: null,
    contribution:
      'Designing 30+ REST endpoints with role-based access control, file uploads and e-mail pipelines; building the job-search, talent-dashboard and admin interfaces; OAuth2 social login, FawryPay escrow payments and a digital wallet with loyalty points.',
    stack: ['FastAPI', 'Angular', 'REST APIs', 'OAuth2'],
  },
  {
    name: 'EXBY.ai',
    kind: 'AI analytics for trade data',
    url: 'https://exby.ai/',
    contribution: 'Building the FastAPI/MySQL backend: tariff analysis, risk indicators and OpenAI-powered insights.',
    stack: ['FastAPI', 'MySQL', 'OpenAI API'],
  },
  {
    name: 'Real-estate tokenization platform',
    kind: 'Blockchain property investment',
    url: null,
    contribution: 'Delivering role-based Angular dashboards for 4 user roles, including real-time KYC tracking.',
    stack: ['Angular', 'WebSockets'],
  },
];

export const SIDE_PROJECTS: readonly SideProject[] = [
  {
    name: 'PharmaLink',
    context: 'ITI graduation project · team of 5',
    description: 'An AI-powered, multi-role pharmacy management platform.',
    stack: ['ASP.NET Core', 'Angular', 'SQL Server'],
    repoUrl: null,
    liveUrl: null,
  },
  {
    name: 'E-Commerce demo',
    context: 'ITI team project · 2 people',
    description:
      'A fully client-side store in vanilla JavaScript: catalog with live filtering and search, fractional star ratings and a real-time cart.',
    stack: ['JavaScript', 'HTML5', 'CSS3', 'Bootstrap'],
    repoUrl: 'https://github.com/hosamayoub/E-Commerce',
    liveUrl: 'https://hosamayoub.github.io/E-Commerce/',
  },
];
