import type { Project } from './types';

/**
 * Featured projects, in showcase order (strongest first).
 *
 * Every statement here comes from the project's repository (README, docs, source)
 * or from the CV. Screenshots are real: Energy Home's come from its repo's
 * docs/screenshots (demo/test data only); Quran Similarities' were captured from the live app.
 */
export const PROJECTS: readonly Project[] = [
  {
    slug: 'energy-home',
    index: '01',
    name: 'Energy Home',
    kicker: 'Full-stack commerce system',
    tagline: 'A bilingual furniture store and the workspace that runs it, from SQL schema to RTL checkout.',
    summary:
      'A complete English/Arabic e-commerce platform for a beds & mattresses store: storefront, customer accounts, checkout with manual payment verification, and a role-based store workspace. Built as Angular 22 → ASP.NET Core 10 → EF Core 10 → SQL Server 2022.',
    category: 'Personal project',
    role: 'Full-stack developer',
    period: '2026',
    inCv: false,
    theme: { accent: '#55E6F2', accent2: '#4D8DFF', glow: '85 230 242', motif: 'commerce' },
    facts: [
      { value: '65', label: 'automated tests: 42 unit, 23 integration' },
      { value: 'EN · AR', label: 'full RTL layout and bilingual content' },
      { value: '4', label: 'staff roles behind a permission matrix' },
      { value: '3', label: 'payment flows, incl. manual transfer verification' },
    ],
    problem:
      'The store started as a polished front-end prototype with hard-coded numbers and a "view as admin" switcher. It had no database, no real accounts and no way for staff to run orders, stock or payments, and Egyptian customers pay by cash on delivery, Vodafone Cash or InstaPay, none of which has an automatic confirmation API.',
    solution:
      'I rebuilt it as a full system: a Clean Architecture .NET API over SQL Server, an Angular storefront and an /admin workspace. Every counter, KPI and countdown now comes from the database. Transfers are confirmed by staff in a dedicated verification flow, and orders cannot move forward until a payment is verified.',
    features: [
      'Storefront with live search (⌘/Ctrl+K), URL-synced filters, variants with per-variant stock, and delivery-area fees',
      'Checkout with atomic stock reservation and server-side price recomputation',
      'Vodafone Cash & InstaPay: reference + receipt upload, staff approve or reject with a reason',
      'Accounts with e-mail verification, lockout, password reset, order tracking and returns with photos',
      'Workspace: revenue dashboard, products, inventory audit, orders state machine, refunds, reviews moderation, CSV exports',
      'Full English/Arabic UI with RTL layout via logical CSS properties',
    ],
    contributions: [
      'Designed the relational schema and ERD, with EF Core code-first migrations and idempotent SQL scripts',
      'Built the ASP.NET Core 10 API in Domain / Application / Infrastructure / API layers with FluentValidation and RFC 7807 errors',
      'Implemented JWT auth with hashed, rotating refresh tokens and reuse detection, plus role & permission policies',
      'Built the Angular 22 storefront and workspace with standalone components, signals and compile-time-checked i18n',
      'Wrote 42 unit and 23 integration tests against a real SQL Server, plus browser end-to-end scripts',
    ],
    architecture: [
      { name: 'Angular 22 client', items: ['Storefront', 'Account', 'Admin workspace', 'i18n EN/AR + RTL'] },
      { name: 'ASP.NET Core 10 API', items: ['Controllers', 'JWT + refresh', 'Rate limiting', 'Swagger', 'RFC 7807 errors'] },
      { name: 'Application & Domain', items: ['Use cases & DTOs', 'FluentValidation', 'Pricing & order rules', 'Permissions'] },
      { name: 'Infrastructure', items: ['EF Core 10', 'Migrations & seeding', 'E-mail outbox', 'Private uploads', 'Background jobs'] },
      { name: 'SQL Server 2022', items: ['Catalog', 'Customers', 'Ordering', 'Store settings'] },
    ],
    decisions: [
      {
        title: 'Manual verification as a first-class state',
        body: 'Vodafone Cash and InstaPay have no confirmation API, so "Pending verification" is a real order state. Staff review the reference and the privately stored receipt, and the order state machine refuses to advance an unverified transfer.',
      },
      {
        title: 'Never trust the client with money',
        body: 'Checkout reserves stock atomically and recomputes every price, fee and offer code on the server. A background job releases stock held by abandoned unpaid orders.',
      },
      {
        title: 'Sessions that resist token theft',
        body: 'Refresh tokens and verification codes are stored hashed, rotated on every use, and a reused token revokes the session. Accounts lock after five failed attempts.',
      },
      {
        title: 'Bilingual by construction',
        body: 'Both UI dictionaries are type-checked for completeness at compile time, database content is stored in both languages, and the layout uses logical CSS properties so Arabic RTL is not a separate stylesheet.',
      },
    ],
    gallery: [
      {
        src: '/images/projects/energy-home/admin-order.webp',
        alt: 'Energy Home workspace showing an order with its timeline, payment and status controls',
        caption: 'Workspace · order detail with status timeline and courier assignment',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/energy-home/payment-ar-rtl.webp',
        alt: 'Arabic right-to-left checkout payment step with InstaPay instructions',
        caption: 'Checkout in Arabic (RTL) · a rejected transfer can be resent',
        kind: 'desktop',
        width: 1366,
        height: 900,
      },
      {
        src: '/images/projects/energy-home/account-mobile.webp',
        alt: 'Mobile account page of the Energy Home store',
        caption: 'Account on mobile',
        kind: 'mobile',
        width: 390,
        height: 844,
      },
      {
        src: '/images/projects/energy-home/admin-verify.webp',
        alt: 'Payment verification queue in the store workspace',
        caption: 'Payments · needs-verification queue',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/energy-home/erd.webp',
        alt: 'Entity relationship diagram of the Energy Home database',
        caption: 'Database ERD',
        kind: 'diagram',
        width: 1600,
        height: 699,
      },
    ],
    stack: ['Angular', 'TypeScript', 'C#', 'ASP.NET Core', 'REST APIs', 'Entity Framework Core', 'SQL Server', 'JWT', 'Clean Architecture', 'Automated testing', 'RTL / i18n'],
    // Private repository: set to 'https://github.com/MariemSameh/energy-home' once it is public.
    repoUrl: null,
    repoNote: 'Private repository · code walkthrough available on request',
    liveUrl: null,
    sourceNote: 'Screenshots from the repository’s end-to-end test runs (demo data).',
  },
  {
    slug: 'quran-similarities',
    index: '02',
    name: 'Quran Similarities',
    kicker: 'AI · Arabic NLP',
    tagline: 'An AI study tool that finds near-identical verses, and writes convincing wrong ones to test your memory.',
    summary:
      'An Arabic learning platform (موسوعة التشابه القرآني) that surfaces verses with near-identical wording, compares them word by word, and generates memorization quizzes whose distractors are produced by a language model.',
    category: 'Personal project',
    role: 'Built end to end',
    period: '2026',
    nativeName: 'موسوعة التشابه القرآني',
    inCv: true,
    theme: { accent: '#E7C77A', accent2: '#9565FF', glow: '231 199 122', motif: 'verses' },
    facts: [
      { value: '70%', label: 'similarity threshold over normalized Arabic text' },
      { value: '2', label: 'LLM providers behind one interface (Gemini, OpenAI)' },
      { value: '3', label: 'quiz levels, with a rule-based fallback' },
      { value: '1', label: 'Docker image serving Angular from FastAPI' },
    ],
    problem:
      'Many verses differ by a single word or a near-identical spelling, which is exactly where people memorizing the Quran slip. Finding those pairs by hand is slow, and a quiz is only useful if its wrong answers are genuinely hard to spot.',
    solution:
      'The backend normalizes Arabic text (diacritics, alef forms, tatweel), precomputes similar verse pairs with sequence matching at a 70% threshold, and stores the exact words that differ. Quizzes ask a language model for a one-word swap or a look-alike spelling grounded in those similar verses, and fall back to deterministic strategies when no model is available.',
    features: [
      'Search any verse and see its look-alikes across the whole Quran',
      'Surah view: similarities within a surah, with all others, or with another surah',
      'Word-level differences between similar verses',
      'Memorization quizzes at three levels, with XP',
      'AI-generated distractors: word swap and visually similar spelling',
      'Dark mode and adjustable font size, RTL Arabic interface',
    ],
    contributions: [
      'Built the FastAPI backend: search, similarities and quiz routers over SQLAlchemy models',
      'Wrote the Arabic normalization and the similarity seeding pipeline (SequenceMatcher, batched)',
      'Designed the LLM prompts and the provider switch (Gemini 2.0 Flash / GPT-4o-mini) with a rule-based fallback',
      'Built the Angular frontend (search, surah similarities, quiz, theming)',
      'Containerized both apps into one multi-stage image and deployed it on Hugging Face Spaces',
    ],
    architecture: [
      { name: 'Angular client', items: ['Search', 'Surah similarities', 'Quiz + XP', 'Theme & font size'] },
      { name: 'FastAPI', items: ['/api/search', '/api/similarities', '/api/quiz', 'Serves the SPA'] },
      { name: 'AI service', items: ['Gemini 2.0 Flash', 'GPT-4o-mini', 'Rule-based fallback'] },
      { name: 'SQLAlchemy · SQLite', items: ['Surahs', 'Ayahs', 'Similarity pairs + diffs', 'Tafseer'] },
    ],
    decisions: [
      {
        title: 'Precompute, don’t search live',
        body: 'Similarity pairs and their word-level diffs are computed once at seed time and stored, so every page is a cheap database read instead of a pairwise comparison over thousands of verses.',
      },
      {
        title: 'Normalize before comparing',
        body: 'Diacritics, Quranic marks, alef variants and tatweel are stripped first, so verses that differ only in vocalization are compared on their actual words.',
      },
      {
        title: 'Only subtle wrong answers',
        body: 'Early strategies that inserted foreign phrases or reordered words produced obvious errors, so they were removed. The generator keeps only same-position word swaps and look-alike spellings, which test memory rather than language skills.',
      },
      {
        title: 'Provider-agnostic AI with a safety net',
        body: 'The model provider is chosen by configuration, and if the call fails or no key is set, deterministic strategies still produce a valid question.',
      },
    ],
    gallery: [
      {
        src: '/images/projects/quran-similarities/search.webp',
        alt: 'Search results listing verses that end with the same phrase',
        caption: 'Search · every verse containing the phrase, with its similarities one click away',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/quran-similarities/quiz.webp',
        alt: 'Quiz setup screen with three difficulty levels',
        caption: 'Quiz · three levels, question count and surah scope',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/quran-similarities/mobile.webp',
        alt: 'Quran Similarities home screen on mobile',
        caption: 'Home on mobile',
        kind: 'mobile',
        width: 390,
        height: 844,
      },
      {
        src: '/images/projects/quran-similarities/home.webp',
        alt: 'Quran Similarities landing page in Arabic',
        caption: 'Landing page',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
    ],
    stack: ['Python', 'FastAPI', 'REST APIs', 'SQLAlchemy', 'SQLite', 'Angular', 'TypeScript', 'Gemini API', 'OpenAI API', 'RAG', 'Arabic text processing', 'Docker'],
    // Private repository: set to 'https://github.com/MariemSameh/quran-similarities' once it is public.
    repoUrl: null,
    repoNote: 'Private repository · the live app is public',
    liveUrl: 'https://mariem15123-quran-similarities1.hf.space/',
    sourceNote: 'Screenshots captured from the live app on Hugging Face Spaces.',
  },
  {
    slug: 'pharmalink',
    index: '03',
    name: 'PharmaLink',
    kicker: 'ITI graduation project · Team of 5',
    tagline: 'One platform for every pharmacy: find a medicine in stock nearby, pay by card or cash, and follow the order live.',
    summary:
      'A multi-role pharmacy platform for customers, pharmacies and admins: medicine search with full drug information, pharmacy browsing, cart and checkout with Stripe or cash on delivery, real-time order tracking over SignalR, and an AI chatbot that suggests alternatives. ASP.NET Core 9 API + Angular 20, deployed live.',
    category: 'Graduation project',
    role: 'Full-stack developer · top API contributor',
    period: '2025',
    team: 'Team project · ITI Full-Stack .NET program · repositories hosted by the team lead',
    inCv: true,
    theme: { accent: '#34D399', accent2: '#4D8DFF', glow: '52 211 153', motif: 'pharmacy' },
    facts: [
      { value: '153', label: 'my commits to the API, the most in a team of five' },
      { value: '3', label: 'roles: customers, pharmacies and admins' },
      { value: '3', label: 'SignalR hubs for live orders and notifications' },
      { value: '2', label: 'payment flows: Stripe card checkout and cash on delivery' },
    ],
    problem:
      'Finding a medicine often means calling pharmacy after pharmacy, especially during shortages. Pharmacies, in turn, have no shared channel to receive orders, and customers have no way to see where a drug is in stock or what happens to their order after they place it.',
    solution:
      'PharmaLink aggregates pharmacy inventories into one catalog with full drug information. Customers order from a pharmacy that has the medicine in stock and pay by card or cash; pharmacies receive the order instantly and move it through a reviewed, timed workflow, while the customer is notified of every status change in real time.',
    features: [
      'Medicine catalog by category with full drug information: indications, dosage, contraindications, warnings',
      'Pharmacy listing with products, ratings and working hours',
      'Favorites, cart and checkout with Stripe card payments or cash on delivery',
      'Live orders: pharmacies are notified of new and cancelled orders, customers of every status change (SignalR)',
      'Pharmacy dashboard with inventory, order management and analytics charts',
      'Admin dashboard across the platform: medicines, pharmacies, users and orders',
      'Email confirmation, JWT authentication and role-based access; pending and suspended pharmacy accounts',
      'AI chatbot (Google Gemini) that suggests alternative medicines',
    ],
    contributions: [
      'Built the cart and order backend: a cart service layer, order submission, patient order history and cancellation, with the patient resolved from JWT claims and role-based authorization',
      'Integrated Stripe Checkout end to end: checkout session, session validation and webhook. A card order is only created after Stripe confirms payment, prices are in EGP, and cancelling a paid order refunds it and restocks the items',
      'Designed the pharmacy order workflow (Under review → Reviewing → Pending → Out for delivery → Delivered, or Rejected) with a statusLastUpdated timestamp on every change',
      'Built real-time notifications with SignalR: pharmacies receive new and cancelled orders live, customers receive status changes, and notifications are stored with read/unread state',
      'Built the Favorites API and, in Angular, the cart and favorites pages, patient order history, pharmacy and admin order management, the pharmacy profile and a responsive pharmacy dashboard',
      'Added auto-rejection with a visible countdown: orders a pharmacy leaves untouched are rejected after 10, 15 or 30 minutes depending on their status',
    ],
    architecture: [
      { name: 'Angular 20 client', items: ['Customer storefront', 'Pharmacy dashboard', 'Admin dashboard', 'Gemini chatbot', 'Chart.js analytics'] },
      { name: 'ASP.NET Core 9 API', items: ['12 controllers', 'JWT + Identity roles', 'FluentValidation', 'Swagger', 'Serilog'] },
      { name: 'Real time', items: ['OrderHub', 'StatusChangeHub', 'AdminHub'] },
      { name: 'Services & repositories', items: ['OrderService', 'StripeService', 'CartService', 'AutoMapper DTOs', 'Repository pattern'] },
      { name: 'Persistence & integrations', items: ['SQL Server · EF Core 9', 'Stripe', 'SendGrid e-mail'] },
    ],
    decisions: [
      {
        title: 'No order before payment',
        body: 'Card checkout creates a Stripe session that carries the account and delivery fee as metadata. The order, its lines, the stock update and the cart reset only happen when the webhook reports checkout.session.completed, so an abandoned payment never leaves a ghost order.',
      },
      {
        title: 'Cancellation that undoes everything',
        body: 'Cancelling refunds a paid order, marks the payment as cancelled or refunded, returns the items to the pharmacy stock and notifies the pharmacy in real time.',
      },
      {
        title: 'Push, not polling',
        body: 'Pharmacies join a SignalR group by pharmacy ID and receive new orders the moment they are placed; status changes are pushed to the individual customer, and every notification is also persisted so nothing is lost while offline.',
      },
      {
        title: 'Orders cannot stall',
        body: 'Every status change stamps statusLastUpdated. The pharmacy dashboard counts down from it and rejects orders left too long in Under review, Reviewing or Pending, so a customer is never left waiting on an unresponsive pharmacy.',
      },
    ],
    gallery: [
      {
        src: '/images/projects/pharmalink/featured.webp',
        alt: 'PharmaLink home page showing featured medicines with prices in EGP and stock status',
        caption: 'Storefront · featured medicines from a real pharmacy, priced in EGP',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/pharmalink/mobile.webp',
        alt: 'PharmaLink home page on a phone',
        caption: 'Home on mobile',
        kind: 'mobile',
        width: 390,
        height: 844,
      },
      {
        src: '/images/projects/pharmalink/categories.webp',
        alt: 'Medicine categories page with antibiotics, anemia, vaccines and more',
        caption: 'Catalog · medicine categories',
        kind: 'desktop',
        width: 1440,
        height: 900,
      },
      {
        src: '/images/projects/pharmalink/cart.webp',
        alt: 'Cart page with delivery options and card or cash payment',
        caption: 'Cart · delivery option and Stripe card or cash on delivery',
        kind: 'desktop',
        width: 1440,
        height: 520,
      },
    ],
    stack: ['C#', 'ASP.NET Core', 'REST APIs', 'Entity Framework Core', 'SQL Server', 'SignalR', 'JWT', 'Stripe', 'Angular', 'TypeScript', 'Gemini API', 'Repository Pattern'],
    repoUrl: 'https://github.com/HosamAyoub/PharmaLink',
    frontendRepoUrl: 'https://github.com/HosamAyoub/PharmaLink-Angular',
    liveUrl: 'https://pharma-link.runasp.net',
    sourceNote: 'Screenshots captured from the live app (public pages only).',
  },
  {
    slug: 'wajbah',
    index: '04',
    name: 'Wajbaah',
    kicker: 'Graduation project · Graded A+',
    tagline: 'A two-sided marketplace connecting home cooks with hungry customers, with chat, promo codes and live reporting.',
    summary:
      'Wajbah (وجبة) is a dual-role food marketplace where home chefs publish menus and customers order, rate and chat with them. A team graduation project at Fayoum University, graded A+.',
    category: 'Graduation project',
    role: 'Backend developer',
    period: '2024',
    team: 'Team project · repository hosted by a teammate',
    nativeName: 'وجبة',
    inCv: true,
    theme: { accent: '#FF9F6B', accent2: '#9565FF', glow: '255 159 107', motif: 'kitchen' },
    facts: [
      { value: 'A+', label: 'final graduation project grade' },
      { value: '2', label: 'user roles: chefs and customers' },
      { value: '2', label: 'databases: SQL Server + MongoDB' },
      { value: '9', label: 'API controllers' },
    ],
    problem:
      'Home cooks have no simple channel to sell their food, and customers who want home-cooked meals have no trusted place to discover cooks, order, and talk to them.',
    solution:
      'An ASP.NET Core 7 Web API serves both roles: chefs manage menus, extras, sizes and promo codes; customers order, rate items and chat with chefs. Relational data lives in SQL Server through EF Core, conversations in MongoDB, and a SignalR hub pushes live reports to an MVC admin dashboard.',
    features: [
      'Separate registration and JWT login for chefs and customers',
      'Menus with sizes, prices and extra items',
      'Orders with status, totals and chef assignment',
      'Promo codes per chef',
      'Customer–chef conversations',
      'Item ratings and favourites',
      'Admin dashboard with live SignalR reporting',
    ],
    contributions: [
      'Architected and built REST API endpoints with C# and ASP.NET Core, including schema design and JWT-based authentication',
      'Built the promo codes feature and the conversation (chat) controller',
      'Linked orders to chefs and exposed customer details on chef order requests',
      'Implemented profile picture updates',
    ],
    architecture: [
      { name: 'Clients', items: ['Customer app', 'Chef app', 'MVC admin dashboard'] },
      { name: 'ASP.NET Core 7 Web API', items: ['9 controllers', 'JWT bearer', 'Rate limiting', 'Swagger', 'AutoMapper DTOs'] },
      { name: 'Repositories', items: ['Generic repository', 'Order, Menu, Chef, Customer, PromoCode, Chat'] },
      { name: 'Persistence', items: ['SQL Server · EF Core 7', 'MongoDB · conversations', 'SignalR hub · live reports'] },
    ],
    decisions: [
      {
        title: 'Two stores for two shapes of data',
        body: 'Orders, menus and users are relational and live in SQL Server via EF Core migrations; chat conversations are append-heavy documents and live in MongoDB.',
      },
      {
        title: 'Repository pattern + DTOs',
        body: 'Controllers talk to repository interfaces and return AutoMapper-mapped DTOs, keeping entities out of the API contract.',
      },
      {
        title: 'Live admin reporting',
        body: 'A SignalR hub pushes report updates to the admin dashboard instead of polling.',
      },
    ],
    gallery: [],
    stack: ['C#', 'ASP.NET Core', 'REST APIs', 'Entity Framework Core', 'SQL Server', 'MongoDB', 'SignalR', 'JWT', 'Repository Pattern'],
    repoUrl: 'https://github.com/its-lena/Wajbaah',
    liveUrl: null,
    sourceNote: 'No screenshots are published in the repository; the architecture is drawn from the source code.',
  },
];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
