import type { AboutContent } from './models';

export const ABOUT: AboutContent = {
  lead: 'I like the part of software nobody sees, and I like making it visible.',
  paragraphs: [
    'I studied Computer Science and Artificial Intelligence at Fayoum University, where my team’s graduation project, Wajbah, earned an A+. Six months of full-stack .NET training at ITI turned that foundation into a habit of shipping: schema, API, interface, tests.',
    'Since September 2025 I have been a software engineer at STONE Middle East, building FastAPI services and Angular dashboards for trade, talent and real-estate platforms: payments, OAuth, role-based access, and AI-generated insights.',
    'Outside work I build the things I wish existed: an AI tool that helps people memorize the Quran by testing them on the verses they are most likely to confuse, and a bilingual store with everything a real shop needs, from checkout to the staff workspace.',
  ],
  principles: [
    { title: 'Model first', body: 'A clear schema and an honest API contract make every later screen easier.' },
    { title: 'Server is the source of truth', body: 'Prices, permissions and state transitions are decided where they can’t be tampered with.' },
    { title: 'Arabic is not an afterthought', body: 'RTL layouts, normalized Arabic text, bilingual content: designed in from day one.' },
    { title: 'Prove it works', body: 'Unit, integration and end-to-end tests are part of the feature, not a follow-up.' },
  ],
  facts: [
    { value: 'Giza', label: 'Egypt' },
    { value: 'Arabic', label: 'Native' },
    { value: 'English', label: 'Professional working' },
  ],
};
