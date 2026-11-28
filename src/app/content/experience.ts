import type { EducationEntry, SkillGroup, TimelineEntry } from './types';

/** Newest first. Source: CV. */
export const EXPERIENCE: readonly TimelineEntry[] = [
  {
    id: 'stone',
    role: 'Software Engineer',
    organization: 'STONE Middle East',
    period: 'Sep 2025 — Present',
    kind: 'work',
    summary:
      'Full-stack engineer (Angular + FastAPI) across four production platforms, including EXBY.eg, a B2B export-import TradeTech platform, and @Job, a talent marketplace.',
    points: [
      'Build the full-stack exporter module for EXBY.eg end to end: FastAPI APIs and an Angular dashboard for products, orders, RFQs, analytics, and shipping.',
      'Design 30+ REST endpoints for @Job with role-based access control, file uploads, and email pipelines, and build its Angular job-search, talent-dashboard, and admin interfaces.',
      'Integrate OAuth2 social login (Google, Facebook, LinkedIn), FawryPay escrow payments, and a digital wallet with loyalty points.',
      'Build the FastAPI/MySQL backend for EXBY.ai, an AI analytics platform for trade data, covering tariff analysis, risk indicators, and OpenAI-powered insights.',
      'Deliver role-based Angular dashboards for 4 user roles on a blockchain real-estate tokenization platform, including real-time KYC tracking.',
    ],
    tags: ['FastAPI', 'Python', 'Angular', 'MySQL', 'OAuth2', 'OpenAI API', 'REST APIs'],
  },
  {
    id: 'iti',
    role: 'Full-Stack .NET Developer Trainee',
    organization: 'Information Technology Institute (ITI)',
    period: 'Mar 2025 — Aug 2025',
    kind: 'training',
    summary: 'Professional training in full-stack .NET development.',
    points: [
      'Built 5+ production-style applications using ASP.NET Core, Angular, SQL Server, and Entity Framework Core, applying Clean Architecture and SOLID principles.',
      'Collaborated in a team of 5 to deliver PharmaLink, an AI-powered multi-role pharmacy management platform, as the program graduation project.',
    ],
    tags: ['ASP.NET Core', 'Angular', 'SQL Server', 'Entity Framework Core', 'Clean Architecture', 'SOLID'],
  },
];

export const EDUCATION: readonly EducationEntry[] = [
  {
    kind: 'degree',
    title: 'B.Sc. Computer and Artificial Intelligence',
    institution: 'Fayoum University',
    period: '2020 — 2024',
    points: [
      'Graduation project: Wajbaah (C#, ASP.NET Core, SQL Server).',
      'Architected and built a REST API for a dual-role home-cooked food marketplace, including relational schema design and JWT-based authentication.',
      'Project awarded A+.',
    ],
  },
  {
    kind: 'certificate',
    title: 'Full-Stack .NET Development Certificate',
    institution: 'Information Technology Institute (ITI)',
    period: '2025',
    points: ['Earned on completing the Full-Stack .NET Developer professional training (Mar — Aug 2025).'],
  },
];

/** Technical skills as listed on the CV, grouped. No proficiency scores by design. */
export const SKILL_GROUPS: readonly SkillGroup[] = [
  { id: 'backend', name: 'Backend & APIs', caption: 'Where the rules live', skills: ['C#', '.NET', 'ASP.NET Core', 'Python', 'FastAPI', 'REST APIs', 'SignalR', 'WebSockets'] },
  { id: 'data', name: 'Data', caption: 'What has to stay true', skills: ['SQL Server', 'MySQL', 'Entity Framework Core', 'SQLAlchemy', 'MongoDB', 'SQLite'] },
  { id: 'security', name: 'Identity & security', caption: 'Who may do what', skills: ['OAuth2', 'JWT Authentication', 'Role-based access control'] },
  { id: 'ai', name: 'AI integration', caption: 'What makes it smarter', skills: ['OpenAI API', 'Gemini API', 'RAG', 'Arabic text processing'] },
  { id: 'frontend', name: 'Frontend', caption: 'What people touch', skills: ['Angular', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3'] },
  { id: 'craft', name: 'Craft', caption: 'How it is held together', skills: ['Clean Architecture', 'SOLID', 'OOP', 'Repository Pattern', 'Automated testing', 'Git', 'Docker', 'Firebase'] },
];
