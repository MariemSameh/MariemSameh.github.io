import type { SkillGroup } from './models';
import { ICONS } from '../core/icons/icons';

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: 'backend',
    title: 'Backend Development',
    caption: 'Where I spend most of my time: APIs, business logic and the plumbing between them.',
    icon: ICONS.Server,
    span: 'wide',
    items: [
      { name: 'C#', monogram: 'C#' },
      { name: 'ASP.NET Core', brand: 'dotnet' },
      { name: 'ASP.NET Core Web API', brand: 'dotnet' },
      { name: 'Entity Framework Core', monogram: 'EF' },
      { name: 'FastAPI', brand: 'fastapi' },
      { name: 'Python', brand: 'python' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    caption: 'Relational and document models, and choosing the right one.',
    icon: ICONS.Database,
    span: 'tall',
    items: [
      { name: 'SQL Server', monogram: 'SQL' },
      { name: 'MySQL', brand: 'mysql' },
      { name: 'MongoDB', brand: 'mongodb' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend',
    caption: 'Building the screens that sit on top of my APIs.',
    icon: ICONS.Monitor,
    span: 'regular',
    items: [
      { name: 'Angular', brand: 'angular' },
      { name: 'TypeScript', brand: 'typescript' },
      { name: 'JavaScript', brand: 'javascript' },
      { name: 'HTML5', brand: 'html5' },
      { name: 'CSS3', brand: 'css' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    caption: 'My everyday workbench.',
    icon: ICONS.Wrench,
    span: 'regular',
    items: [
      { name: 'Git', brand: 'git' },
      { name: 'GitHub', brand: 'github' },
      { name: 'Visual Studio', monogram: 'VS' },
      { name: 'VS Code', monogram: '</>' },
    ],
  },
  {
    id: 'concepts',
    title: 'Core Concepts',
    caption: 'The engineering ideas that shape how I structure code.',
    icon: ICONS.Braces,
    span: 'full',
    items: [
      { name: 'RESTful APIs', monogram: '{ }' },
      { name: 'SOLID Principles', monogram: 'S' },
      { name: 'Object-Oriented Programming', monogram: 'OOP' },
      { name: 'Dependency Injection', monogram: 'DI' },
      { name: 'Repository Pattern', monogram: 'RP' },
      { name: 'Authentication & Authorization', monogram: 'Au' },
      { name: 'JWT', brand: 'jwt' },
      { name: 'LINQ', monogram: 'LQ' },
    ],
  },
];
