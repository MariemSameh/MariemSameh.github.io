import type { EducationEntry, TimelineEntry } from './models';

/** Newest first. Source: CV. */
export const EXPERIENCE: readonly TimelineEntry[] = [
  {
    id: 'stone',
    role: 'Software Engineer',
    organization: 'STONE Middle East',
    period: 'Sep 2025 — Present',
    summary: 'Full-stack engineer (Angular + FastAPI) across four production platforms.',
    points: [
      'Building the full-stack exporter module for EXBY.eg, a B2B export–import TradeTech platform.',
      'Designing 30+ REST endpoints for @Job with role-based access control, file uploads and e-mail pipelines.',
      'Integrating OAuth2 social login (Google, Facebook, LinkedIn), FawryPay escrow payments and a digital wallet with loyalty points.',
      'Building the FastAPI/MySQL backend for EXBY.ai with tariff analysis, risk indicators and OpenAI-powered insights.',
      'Delivering role-based Angular dashboards for 4 user roles on a blockchain real-estate tokenization platform, with real-time KYC tracking.',
    ],
    tags: ['FastAPI', 'Angular', 'MySQL', 'OAuth2', 'OpenAI API'],
  },
  {
    id: 'iti',
    role: 'Full-Stack .NET Developer Trainee',
    organization: 'Information Technology Institute (ITI)',
    period: 'Mar 2025 — Aug 2025',
    summary: 'Intensive professional training in full-stack .NET development.',
    points: [
      'Built 5+ production-style applications with ASP.NET Core, Angular, SQL Server and Entity Framework Core, applying Clean Architecture and SOLID.',
      'Delivered PharmaLink, an AI-powered multi-role pharmacy management platform, in a team of 5 as the graduation project.',
    ],
    tags: ['ASP.NET Core', 'Angular', 'SQL Server', 'EF Core'],
  },
];

export const EDUCATION: readonly EducationEntry[] = [
  {
    kind: 'degree',
    title: 'B.Sc. Computer and Artificial Intelligence',
    institution: 'Fayoum University',
    period: '2020 — 2024',
    detail: 'Graduation project: Wajbah, a dual-role home-cooked food marketplace. Graded A+.',
    projectSlug: 'wajbah',
  },
  {
    kind: 'certificate',
    title: 'Full-Stack .NET Development Certificate',
    institution: 'Information Technology Institute (ITI)',
    period: '2025',
    detail: 'Six-month professional program: ASP.NET Core, Angular, SQL Server, EF Core, Clean Architecture.',
  },
];
