import type { SkillLayer } from './models';

/**
 * Skills as the layers of a system. Names that also appear in a project's
 * `stack` light up that project in the interactive expertise map.
 * Source: CV skills + technologies verified in the repositories.
 */
export const SKILL_LAYERS: readonly SkillLayer[] = [
  {
    id: 'interface',
    name: 'Interface',
    caption: 'What people touch',
    skills: ['Angular', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'RTL / i18n'],
  },
  {
    id: 'api',
    name: 'APIs & services',
    caption: 'Where the rules live',
    skills: ['C#', 'ASP.NET Core', 'Python', 'FastAPI', 'REST APIs', 'SignalR', 'WebSockets', 'OAuth2', 'JWT'],
  },
  {
    id: 'data',
    name: 'Data',
    caption: 'What has to stay true',
    skills: ['SQL Server', 'MySQL', 'MongoDB', 'SQLite', 'Entity Framework Core', 'SQLAlchemy'],
  },
  {
    id: 'ai',
    name: 'AI',
    caption: 'What makes it smarter',
    skills: ['OpenAI API', 'Gemini API', 'RAG', 'Arabic text processing'],
  },
  {
    id: 'craft',
    name: 'Craft',
    caption: 'How it is held together',
    skills: ['Clean Architecture', 'SOLID', 'Repository Pattern', 'Automated testing', 'Docker', 'Git', 'Firebase'],
  },
];
