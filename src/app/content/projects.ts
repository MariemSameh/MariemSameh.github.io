import type { Project } from './models';
import { ICONS } from '../core/icons/icons';

/**
 * Featured projects. Order here = order on the page.
 *
 * Honesty rules used when writing this file:
 *  - Only facts you provided (brief + CV) are stated.
 *  - Missing links are `null` and render as "coming soon", never a fake URL.
 *  - `decisions` are left empty until you add your own engineering notes;
 *    the detail page then shows a clear placeholder instead of invented content.
 *
 * To add screenshots: put files in public/images/projects/<slug>/ and list them in `screenshots`.
 * To add a card thumbnail: set `thumbnail: '/images/projects/<slug>/cover.webp'`.
 */
export const PROJECTS: readonly Project[] = [
  {
    slug: 'wajbah',
    name: 'Wajbah',
    kicker: 'Graduation project · Food marketplace',
    summary: 'A dual-role food ordering platform connecting home cooks with customers, powered by a REST API built with ASP.NET Core.',
    accent: 'brass',
    icon: ICONS.Utensils,
    year: null,
    role: 'Backend engineer',
    context: 'Graduation project, Fayoum University',
    highlight: 'Graded A+',
    stack: [
      { name: 'C#', monogram: 'C#' },
      { name: 'ASP.NET Core 7', brand: 'dotnet' },
      { name: 'MongoDB', brand: 'mongodb' },
      { name: 'JWT', brand: 'jwt' },
    ],
    features: ['Order management', 'Promotions and discounts', 'Ratings and reviews', 'Backend REST API serving two user roles'],
    problem:
      'Home cooks have few simple ways to reach customers, and people looking for home-cooked food have no dedicated place to order it.',
    solution:
      'Wajbah brings both sides onto one platform. A single backend API handles orders, promotions and feedback for two distinct roles, cooks and customers.',
    contributions: [
      'Architected and built the REST API for the dual-role marketplace.',
      'Designed the data model behind orders, promotions and reviews.',
      'Implemented JWT-based authentication.',
      'Built the order management, promotions/discounts and ratings & reviews features.',
    ],
    architecture: [
      { name: 'Client applications', detail: 'Consume the platform through the REST API' },
      { name: 'ASP.NET Core 7 Web API', detail: 'Endpoints, business rules and JWT authentication' },
      { name: 'MongoDB', detail: 'Persistence for users, orders, promotions and reviews' },
    ],
    decisions: [],
    thumbnail: null,
    screenshots: [],
    repoUrl: null,
    liveUrl: null,
  },
  {
    slug: 'quran-similarities',
    name: 'Quran Similarities',
    kicker: 'AI · Semantic search',
    summary:
      'An AI-powered learning platform that explores semantic similarities between Quranic verses, with verse comparison and generated quizzes.',
    accent: 'tide',
    icon: ICONS.BookOpen,
    year: null,
    role: 'Full-stack developer (end-to-end)',
    context: 'Personal project',
    highlight: 'Deployed on Hugging Face Spaces',
    stack: [
      { name: 'FastAPI', brand: 'fastapi' },
      { name: 'Python', brand: 'python' },
      { name: 'Angular', brand: 'angular' },
      { name: 'SQLite', brand: 'sqlite' },
      { name: 'SQLAlchemy', monogram: 'SA' },
      { name: 'LLM integration', monogram: 'AI' },
    ],
    features: [
      'Semantic similarity between Quranic verses',
      'Side-by-side verse comparison',
      'AI-generated quizzes',
      'Arabic text processing',
      'Retrieval-augmented generation (RAG)',
    ],
    problem:
      'Many Quranic verses share wording or meaning, but spotting and studying those connections by hand is slow, especially for learners.',
    solution:
      'A FastAPI backend processes Arabic text, finds semantically similar verses and uses retrieval-augmented generation with a language model to power comparison and quiz features.',
    contributions: [
      'Built the application end-to-end with FastAPI and SQLAlchemy.',
      'Implemented Arabic text processing and verse comparison.',
      'Integrated a large language model with RAG for quiz generation and insights.',
      'Deployed the application on Hugging Face Spaces.',
    ],
    architecture: [
      { name: 'Angular client', detail: 'Search, comparison and quiz interface' },
      { name: 'FastAPI service', detail: 'Arabic text processing, similarity and quiz endpoints' },
      { name: 'RAG + LLM', detail: 'Retrieves relevant verses and grounds model output' },
      { name: 'SQLite via SQLAlchemy', detail: 'Verse data and application storage' },
    ],
    decisions: [],
    thumbnail: null,
    screenshots: [],
    repoUrl: null,
    liveUrl: null,
  },
  {
    slug: 'neferx',
    name: 'NeferX',
    kicker: 'AI · Document OCR',
    summary:
      'An AI-powered OCR application that turns documents into text, with user accounts, request tracking and subscription-based usage limits.',
    accent: 'coral',
    icon: ICONS.ScanText,
    year: null,
    role: 'Developer',
    context: 'Project',
    stack: [
      { name: 'Python', brand: 'python' },
      { name: 'Gradio', brand: 'gradio' },
      { name: 'SQL database', monogram: 'SQL' },
    ],
    features: [
      'OCR-based document processing',
      'User management',
      'Request and response tracking',
      'Subscription management with free usage limits',
    ],
    problem:
      'Extracting text from documents by hand is tedious. Offering OCR as a service also means knowing who is using it, and how much.',
    solution:
      'NeferX wraps an OCR pipeline in a Gradio interface and backs it with a SQL database for users, request history and subscription tiers, including a free usage allowance.',
    contributions: [
      'Built the OCR document processing flow.',
      'Implemented user management.',
      'Added request and response tracking.',
      'Implemented subscription management with free usage limits.',
    ],
    architecture: [
      { name: 'Gradio interface', detail: 'Upload documents and view extracted text' },
      { name: 'Python application', detail: 'OCR processing, usage limits and user logic' },
      { name: 'SQL database', detail: 'Users, subscriptions and request/response history' },
    ],
    decisions: [],
    thumbnail: null,
    screenshots: [],
    repoUrl: null,
    liveUrl: null,
  },
  {
    slug: 'bookbazaar',
    name: 'BookBazaar',
    kicker: 'Web app · E-commerce',
    summary:
      'An online bookstore built with ASP.NET Core MVC, covering the full journey from browsing to checkout plus an admin back office.',
    accent: 'sky',
    icon: ICONS.Library,
    year: null,
    role: 'Developer',
    context: 'Project',
    stack: [
      { name: 'C#', monogram: 'C#' },
      { name: 'ASP.NET Core MVC', brand: 'dotnet' },
    ],
    features: ['Authentication and authorization', 'Admin management', 'Shopping cart', 'Checkout workflow', 'Database integration'],
    problem:
      'An online bookstore serves two audiences: shoppers who want to browse and buy easily, and admins who need to keep the catalog and orders in shape.',
    solution:
      'BookBazaar uses ASP.NET Core MVC to deliver a role-aware storefront. Customers get a cart and checkout flow, and admins get management screens, all backed by a database.',
    contributions: [
      'Implemented authentication and role-based authorization.',
      'Built the admin management area.',
      'Built the shopping cart and checkout workflow.',
      'Integrated the application with its database.',
    ],
    architecture: [
      { name: 'Browser', detail: 'Server-rendered Razor views' },
      { name: 'ASP.NET Core MVC', detail: 'Controllers, views and auth for customers and admins' },
      { name: 'Database', detail: 'Books, users, carts and orders' },
    ],
    decisions: [],
    thumbnail: null,
    screenshots: [],
    repoUrl: null,
    liveUrl: null,
  },
];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
