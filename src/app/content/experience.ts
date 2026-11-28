import type { TimelineEntry } from './models';

/** Newest first. Dates and details come from the CV; edit freely. */
export const TIMELINE: readonly TimelineEntry[] = [
  {
    id: 'stone',
    kind: 'work',
    role: 'Software Engineer',
    organization: 'STONE Middle East',
    period: 'Sep 2025 – Present',
    summary:
      'Full-stack engineer (Angular + FastAPI) across four production platforms, including EXBY.eg, a B2B export-import TradeTech platform, and @Job, a talent marketplace.',
    points: [
      'Building the full-stack exporter module for EXBY.eg end to end: FastAPI APIs and an Angular dashboard for products, orders, RFQs, analytics and shipping.',
      'Designing 30+ REST endpoints for @Job with role-based access control, file uploads and email pipelines, plus its job-search, talent-dashboard and admin interfaces.',
      'Integrating OAuth2 social login (Google, Facebook, LinkedIn), FawryPay escrow payments and a digital wallet with loyalty points.',
      'Building the FastAPI/MySQL backend for EXBY.ai, an AI analytics platform for trade data: tariff analysis, risk indicators and OpenAI-powered insights.',
      'Delivering role-based Angular dashboards for 4 user roles on a blockchain real-estate tokenization platform, including real-time KYC tracking.',
    ],
    tags: ['FastAPI', 'Angular', 'MySQL', 'OAuth2', 'OpenAI API'],
  },
  {
    id: 'iti',
    kind: 'training',
    role: 'Full-Stack .NET Developer Trainee',
    organization: 'Information Technology Institute (ITI)',
    period: 'Mar 2025 – Aug 2025',
    summary: 'Intensive professional training in full-stack .NET development, finished with the Full-Stack .NET Development Certificate.',
    points: [
      'Built 5+ production-style applications with ASP.NET Core, Angular, SQL Server and Entity Framework Core, applying Clean Architecture and SOLID principles.',
      'Collaborated in a team of 5 to deliver PharmaLink, an AI-powered multi-role pharmacy management platform, as the graduation project.',
    ],
    tags: ['ASP.NET Core', 'Angular', 'SQL Server', 'EF Core', 'Clean Architecture'],
  },
  {
    id: 'fayoum',
    kind: 'education',
    role: 'B.Sc. Computer and Artificial Intelligence',
    organization: 'Fayoum University',
    period: '2020 – 2024',
    summary: 'Graduation project: Wajbah, a dual-role home-cooked food marketplace. Graded A+.',
    points: ['Architected and built the REST API with C# and ASP.NET Core, including schema design and JWT-based authentication.'],
    tags: ['C#', 'ASP.NET Core', 'REST APIs'],
    projectSlug: 'wajbah',
  },
];
