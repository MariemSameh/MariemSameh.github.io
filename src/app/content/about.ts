import type { AboutContent } from './models';
import { ICONS } from '../core/icons/icons';

export const ABOUT: AboutContent = {
  lead: 'I studied Computer Science and Artificial Intelligence, then sharpened my craft building real products, and I have kept building ever since.',
  paragraphs: [
    'I started with C# and ASP.NET Core and fell for the backend: the parts of a product nobody sees but everybody depends on. Designing a schema, shaping an API contract and deciding where a rule belongs are the problems I enjoy most.',
    'Through intensive full-stack training at ITI and production work since then, I learned to carry a feature all the way through: data model, endpoints, authentication, and the Angular screen a person finally touches.',
    'Lately I have been exploring how AI fits into everyday software. That means retrieval, language models and practical features that make an application more useful, not just more impressive.',
  ],
  principles: [
    {
      icon: ICONS.Compass,
      title: 'Understand before building',
      body: 'I start with the problem and the people behind it, then the data, and only then the code.',
    },
    {
      icon: ICONS.Layers,
      title: 'Clear boundaries',
      body: 'Layered architecture, SOLID and dependency injection keep systems easy to change and reason about.',
    },
    {
      icon: ICONS.ShieldCheck,
      title: 'Secure by default',
      body: 'Authentication, authorization and validation are part of the design, not an afterthought.',
    },
    {
      icon: ICONS.Sparkles,
      title: 'Always learning',
      body: 'New tools are exciting, but I learn them properly before I claim them.',
    },
  ],
  exploring: ['LLM-powered features', 'Retrieval-augmented generation', 'Clean Architecture', 'Real-time apps with SignalR'],
  facts: [
    { label: 'Based in', value: 'Giza, Egypt' },
    { label: 'Degree', value: 'B.Sc. Computer & AI' },
    { label: 'Trained at', value: 'ITI · Full-Stack .NET' },
    { label: 'Languages', value: 'Arabic · English' },
  ],
};
