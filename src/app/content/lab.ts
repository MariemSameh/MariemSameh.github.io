import type { ApiEndpoint, ArchitectureModel, DbSchema, TechNode } from './types';

/* ════════════════════════════════════════════════════════════════════════════
 * Engineering Lab data.
 * Architecture, endpoints, entities and rules come from the repositories:
 *  - energy-home: docs/API.md, Database/ERD/energy-home.mmd, Domain/Rules/OrderRules.cs
 *  - quran-similarities: backend/models.py, backend/routers/*.py
 *  - Wajbaah (its-lena/Wajbaah): Wajbah_API/Models/*.cs, Controllers/*.cs
 * Response bodies keep the real field names; their values are illustrative.
 * ════════════════════════════════════════════════════════════════════════════ */

export const ARCHITECTURES: readonly ArchitectureModel[] = [
  {
    projectSlug: 'energy-home',
    title: 'Energy Home · Clean Architecture',
    caption: 'Angular 22 → ASP.NET Core 10 → EF Core 10 → SQL Server 2022. Dependencies point inward: the Domain knows nothing about HTTP or databases.',
    layers: [
      {
        id: 'client',
        name: 'Presentation',
        tech: 'Angular 22',
        responsibility: 'Storefront, customer account and the /admin workspace. Standalone components and signals; renders state, never decides prices or permissions.',
        components: ['Storefront & live search', 'Checkout & payment step', 'Account & order tracking', 'Admin workspace', 'EN / AR dictionaries + RTL'],
        rules: ['Both i18n dictionaries are type-checked for completeness', 'Guests keep a bag via an X-Shopper-Key header'],
      },
      {
        id: 'api',
        name: 'API',
        tech: 'ASP.NET Core 10',
        responsibility: 'HTTP boundary: routing, authentication, authorization policies, validation filter, rate limiting and RFC 7807 problem responses.',
        components: ['Storefront / Account / Admin controllers', 'JWT bearer + permission claims', 'Validation filter', 'Exception → problem+json', 'Swagger / OpenAPI'],
        rules: ['Sign-in & tracking: 20 req/min per IP', 'Errors carry a stable code, e.g. out_of_stock, invalid_transition'],
      },
      {
        id: 'application',
        name: 'Application',
        tech: 'Use cases',
        responsibility: 'Orchestrates each use case: checkout, cart, payments verification, catalog administration, dashboards. Talks to abstractions, not to EF Core directly.',
        components: ['CheckoutService', 'CartService & CouponEvaluator', 'AdminOrderService', 'AuthService', 'Permissions matrix', 'DTOs + FluentValidation'],
        rules: ['Prices are recomputed on the server at checkout', 'SuperAdmin all · Manager all but team/settings · Support · Inventory'],
      },
      {
        id: 'domain',
        name: 'Domain',
        tech: 'Entities & rules',
        responsibility: 'The business truth: entities, enums and pure rules such as the order state machine and pricing. No framework dependencies.',
        components: ['Catalog / Customers / Ordering / Store entities', 'OrderStateMachine', 'Pricing (coupons, delivery fee, installments)', 'Luhn card validation'],
        rules: ['Pending → Confirmed → Preparing → Shipped → OutForDelivery → Delivered', 'Customers may cancel only before shipping'],
      },
      {
        id: 'infrastructure',
        name: 'Infrastructure',
        tech: 'EF Core 10',
        responsibility: 'Persistence and the outside world: DbContext, configurations, migrations & seeding, e-mail outbox, private file storage and background jobs.',
        components: ['AppDbContext + configurations', 'Code-first migrations', 'E-mail outbox', 'Private receipt uploads', 'OrderExpiryService'],
        rules: ['rowversion concurrency tokens on variants and orders', 'Abandoned unpaid orders release reserved stock'],
      },
      {
        id: 'database',
        name: 'Database',
        tech: 'SQL Server 2022',
        responsibility: 'Relational store for catalog, customers, ordering and store settings, with unique, filtered indexes and soft deletes.',
        components: ['Catalog', 'Customers & sessions', 'Ordering & payments', 'Content & settings'],
        rules: ['Refresh tokens stored as SHA-256 hashes', 'Order numbers from a SQL sequence'],
      },
    ],
    trace: {
      title: 'Trace: POST /api/checkout/orders',
      steps: [
        { layer: 'client', text: 'Customer confirms the bag; Angular sends the address, delivery slot and coupon.' },
        { layer: 'api', text: 'JWT is validated, the body passes the validation filter, the request hits CheckoutController.' },
        { layer: 'application', text: 'CheckoutService re-prices every line, evaluates the coupon and computes the delivery fee.' },
        { layer: 'domain', text: 'Pricing rules and the order state machine create the order in Pending.' },
        { layer: 'infrastructure', text: 'Stock is reserved atomically (rowversion), the order and its item snapshots are saved.' },
        { layer: 'database', text: 'One transaction commits Orders, OrderItems, CouponRedemptions and the reservation.' },
      ],
    },
  },
  {
    projectSlug: 'quran-similarities',
    title: 'Quran Similarities · AI pipeline',
    caption: 'One Docker image: FastAPI serves the Angular build and the /api routers. Similarities are precomputed at seed time.',
    layers: [
      {
        id: 'client',
        name: 'Presentation',
        tech: 'Angular',
        responsibility: 'Arabic RTL interface: search, surah similarities, quiz with XP, theme and font size.',
        components: ['Search', 'Surah similarities', 'Quiz', 'Theme & font-size services'],
        rules: ['Loading interceptor around every API call'],
      },
      {
        id: 'api',
        name: 'API',
        tech: 'FastAPI',
        responsibility: 'Three routers under /api (search, similarities, quiz) plus a catch-all that serves the SPA.',
        components: ['/api/search', '/api/similarities/{ayah_id}', '/api/surah-similarities/{surah_id}', '/api/quiz/*'],
        rules: ['CORS origins from configuration'],
      },
      {
        id: 'application',
        name: 'Services',
        tech: 'Python',
        responsibility: 'Arabic normalization, word-level diff segments and quiz generation with an AI provider switch.',
        components: ['normalize()', 'compute_segments() · SequenceMatcher', 'ai_service (Gemini / OpenAI)', 'error_generator (rule-based fallback)'],
        rules: ['Only subtle distractors: same-position swaps and look-alike spellings'],
      },
      {
        id: 'infrastructure',
        name: 'Seeding',
        tech: 'Batch jobs',
        responsibility: 'Loads surahs, ayahs and tafseer, then precomputes similarity pairs at a 70% threshold with their differing words.',
        components: ['seed.py', 'seed_similarities.py', 'seed_tafseer.py'],
        rules: ['Pairs computed once, read many times'],
      },
      {
        id: 'database',
        name: 'Database',
        tech: 'SQLAlchemy · SQLite',
        responsibility: 'Surahs, ayahs (with tafseer) and similarity pairs with score, type and diff words.',
        components: ['surahs', 'ayahs', 'similarities'],
        rules: ['diff_words stored as JSON'],
      },
    ],
    trace: {
      title: 'Trace: GET /api/similarities/{ayah_id}',
      steps: [
        { layer: 'client', text: 'User opens a verse; Angular asks for its look-alikes.' },
        { layer: 'api', text: 'The similarities router loads the source ayah and its pairs.' },
        { layer: 'application', text: 'compute_segments() diffs normalized words into same / removed / added segments.' },
        { layer: 'infrastructure', text: 'Pairs were produced earlier by the seeding pipeline, so no pairwise search runs now.' },
        { layer: 'database', text: 'Reads similarities where ayah1_id or ayah2_id matches.' },
      ],
    },
  },
];

export const API_ENDPOINTS: readonly ApiEndpoint[] = [
  {
    id: 'eh-checkout',
    projectSlug: 'energy-home',
    method: 'POST',
    path: '/api/checkout/orders',
    access: 'signed in',
    summary: 'Places the order from the bag: reserves stock, re-prices on the server and applies the offer code.',
    request: {
      headers: ['Authorization: Bearer <accessToken>', 'Accept-Language: ar'],
      contentType: 'application/json',
      body: `{
  "addressId": 12,
  "newAddress": null,
  "saveAddress": false,
  "deliveryDate": "2026-12-03",
  "timeSlotId": 2,
  "assembly": true,
  "deliveryNote": "Call before arrival",
  "acceptTerms": true
}`,
    },
    responses: [
      {
        status: 201,
        label: 'Created',
        body: `{
  "orderNumber": "EN-ORD-7101",
  "total": 16650
}`,
      },
      {
        status: 409,
        label: 'Conflict',
        body: `{
  "type": "about:blank",
  "title": "Out of stock",
  "status": 409,
  "code": "out_of_stock"
}`,
      },
    ],
    note: 'Field names match PlaceOrderRequest / PlaceOrderResponse in the source; values are illustrative. The offer code comes from the bag.',
  },
  {
    id: 'eh-pay',
    projectSlug: 'energy-home',
    method: 'POST',
    path: '/api/checkout/orders/{orderNumber}/pay',
    access: 'signed in',
    summary: 'Cash on delivery confirms the order; Vodafone Cash or InstaPay sets it to Pending verification until staff review the receipt.',
    request: {
      headers: ['Authorization: Bearer <accessToken>'],
      contentType: 'multipart/form-data',
      body: `method=VodafoneCash
acceptTerms=true
transactionReference=VF-88213044   (4–100 chars)
senderAccount=010xxxxxxxx           (optional)
receipt=@receipt.jpg                (JPG/PNG/WebP/PDF ≤ 5 MB)`,
    },
    responses: [
      { status: 200, label: 'OK', body: `{
  "success": true,
  "orderNumber": "EN-ORD-7101",
  "paymentStatus": "PendingVerification",
  "message": "We will confirm your transfer shortly."
}` },
      { status: 400, label: 'Bad Request', body: `{
  "status": 400,
  "code": "receipt_required",
  "title": "A payment receipt is required"
}` },
      { status: 409, label: 'Conflict', body: `{
  "status": 409,
  "code": "reference_used"
}` },
    ],
    note: 'Form fields, error codes and PayOrderResponse fields are from the source; values are illustrative.',
  },
  {
    id: 'eh-verify',
    projectSlug: 'energy-home',
    method: 'POST',
    path: '/api/admin/payments/{id}/verify',
    access: 'staff · refunds permission',
    summary: 'Manual transfer verification. Approve → payment Succeeded, order Paid + Confirmed. Reject (note required) → customer can resubmit.',
    request: {
      headers: ['Authorization: Bearer <staff accessToken>'],
      contentType: 'application/json',
      body: `{
  "approve": false,
  "note": "Reference not found in the Vodafone Cash statement"
}`,
    },
    responses: [
      { status: 200, label: 'OK', body: `{
  "id": 318,
  "orderNumber": "EN-ORD-7101",
  "customer": "…",
  "method": "VodafoneCash",
  "methodLabel": "Vodafone Cash",
  "amount": 16650,
  "refunded": 0,
  "…": "status, reference, verification note"
}` },
      { status: 409, label: 'Conflict', body: `{
  "status": 409,
  "title": "This payment has already been decided"
}` },
    ],
    note: 'VerifyPaymentRequest(approve, note) and the AdminPaymentDto return type are from the source; values are illustrative.',
  },
  {
    id: 'eh-refresh',
    projectSlug: 'energy-home',
    method: 'POST',
    path: '/api/auth/refresh',
    access: 'public',
    summary: 'Exchanges a refresh token for a new pair. Tokens rotate on every use; replaying an old one revokes the whole session family.',
    request: { contentType: 'application/json', body: `{
  "refreshToken": "q2V…8Zs"
}` },
    responses: [
      { status: 200, label: 'OK', body: `{
  "user": { "id": 7, "fullName": "…", "role": "Customer", "isStaff": false },
  "accessToken": "eyJhbGciOi…",
  "accessTokenExpiresAt": "2026-11-28T18:30:00Z",
  "refreshToken": "N7c…1Qa",
  "refreshTokenExpiresAt": "2026-12-28T18:00:00Z"
}` },
      { status: 401, label: 'Unauthorized', body: `{
  "status": 401,
  "title": "Session expired or revoked"
}` },
    ],
    note: 'RefreshRequest and AuthResponse fields are from the source; token values are illustrative.',
  },
  {
    id: 'eh-products',
    projectSlug: 'energy-home',
    method: 'GET',
    path: '/api/products',
    access: 'public',
    summary: 'Listing with filters (category, size, price, material, colour, storage, rating, stock, sale), sorting and paging.',
    request: { headers: ['Accept-Language: ar'], query: '?category=beds&size=Queen&material=Wood&sort=price&page=1&pageSize=12' },
    responses: [
      { status: 200, label: 'OK', body: `{
  "items": [
    { "slug": "nora-storage-bed", "reference": "EN-2401",
      "price": 21500, "salePrice": 18500,
      "averageRating": 4.7, "reviewCount": 31 }
  ],
  "page": 1, "pageSize": 12,
  "totalCount": 48, "totalPages": 4
}` },
    ],
    note: 'The paging envelope and filters are documented; items use ERD field names with sample values.',
  },
  {
    id: 'qs-similarities',
    projectSlug: 'quran-similarities',
    method: 'GET',
    path: '/api/similarities/{ayah_id}',
    access: 'public',
    summary: 'Returns the source verse and every precomputed look-alike, each with word-level segments marking what is the same, removed or added.',
    request: { query: '?prefix=false&prefix_words=3' },
    responses: [
      { status: 200, label: 'OK', body: `{
  "source": { "id": 42, "surah_id": 2, "surah_name": "البقرة",
              "ayah_number": 35, "text": "…" },
  "similarities": [
    {
      "id": 913,
      "similarity_score": 0.86,
      "similarity_type": "partial",
      "matching_words_count": 9,
      "diff_words": ["…"],
      "ayah": { "id": 1017, "surah_id": 7, "ayah_number": 19, "text": "…" },
      "source_segments":  [{ "text": "…", "type": "same" },
                           { "text": "…", "type": "removed" }],
      "similar_segments": [{ "text": "…", "type": "same" },
                           { "text": "…", "type": "added" }]
    }
  ]
}` },
      { status: 200, label: 'Not found (as returned)', body: `{ "error": "Ayah not found" }` },
    ],
    note: 'Shape copied from backend/routers/similarities.py; ids and scores are illustrative.',
  },
  {
    id: 'qs-search',
    projectSlug: 'quran-similarities',
    method: 'GET',
    path: '/api/search',
    access: 'public',
    summary: 'Normalizes the Arabic query (diacritics, alef forms, tatweel) and returns up to 20 matching verses.',
    request: { query: '?q=…' },
    responses: [
      { status: 200, label: 'OK', body: `[
  { "id": 42, "surah_id": 2, "surah_name": "البقرة",
    "ayah_number": 35, "text": "…" }
]` },
    ],
    note: 'Shape copied from backend/routers/search.py; values are illustrative.',
  },
  {
    id: 'qs-quiz',
    projectSlug: 'quran-similarities',
    method: 'GET',
    path: '/api/quiz/errordetect',
    access: 'public',
    summary: 'Builds a "spot the error" question: an LLM swaps one word or uses a look-alike spelling; rule-based strategies take over if no model is available.',
    request: { query: '?difficulty=medium&surah_ids=2,3' },
    responses: [
      { status: 200, label: 'OK', body: `{
  "type": "errordetect",
  "difficulty": "medium",
  "displayed_text": "…",
  "correct_text": "…",
  "is_correct": false,
  "modified_by_ai": true,
  "modified_positions": [4],
  "explanation": "…",
  "source": { "surah_name": "آل عمران", "ayah_number": 7 }
}` },
    ],
    note: 'Response keys copied from routers/quiz.py; values are illustrative.',
  },
  {
    id: 'wj-promo',
    projectSlug: 'wajbah',
    method: 'POST',
    path: '/api/PromoCodes',
    access: 'chef (JWT)',
    summary: 'A chef creates a promo code; every action returns the shared APIResponse envelope.',
    request: { headers: ['Authorization: Bearer <chef token>'], contentType: 'application/json', body: `{
  "name": "HOMEMADE15",
  "startDate": "2024-05-01T00:00:00",
  "expireDate": "2024-05-31T23:59:59",
  "discountPercentage": 15,
  "maxUsers": 100,
  "maxLimit": 500,
  "minLimit": 100,
  "chefIds": ["…"]
}` },
    responses: [
      { status: 201, label: 'Created', body: `{
  "statusCode": 201,
  "isSuccess": true,
  "errorMessages": [],
  "result": { "…": "the created promo code" }
}` },
    ],
    note: 'Route, PromoCodeCreateDTO and the APIResponse envelope are from the source; values are illustrative.',
  },
];

export const DB_SCHEMAS: readonly DbSchema[] = [
  {
    projectSlug: 'energy-home',
    title: 'Energy Home · Ordering core',
    caption: 'The heart of the 43-table SQL Server schema: how a variant becomes an order line, and how money is verified.',
    source: 'Database/ERD/energy-home.mmd (EF Core code-first)',
    entities: [
      { id: 'Users', name: 'Users', group: 'Customers', x: 8, y: 14, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'Email', type: 'nvarchar', key: 'UK' }, { name: 'PasswordHash', type: 'nvarchar', note: 'PBKDF2' },
        { name: 'Role', type: 'nvarchar', note: 'Customer | SuperAdmin | Manager | Support | Inventory' }, { name: 'FailedLoginCount', type: 'int' }, { name: 'LockoutEndsAt', type: 'datetime2' } ] },
      { id: 'RefreshTokens', name: 'RefreshTokens', group: 'Customers', x: 8, y: 66, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'UserId', type: 'int', key: 'FK' }, { name: 'TokenHash', type: 'nvarchar', key: 'UK', note: 'SHA-256' },
        { name: 'RevokedAt', type: 'datetime2' }, { name: 'ReplacedByTokenHash', type: 'nvarchar' } ] },
      { id: 'Orders', name: 'Orders', group: 'Ordering', x: 40, y: 14, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'OrderNumber', type: 'nvarchar', key: 'UK', note: 'EN-ORD-7101 (sequence)' }, { name: 'UserId', type: 'int', key: 'FK' },
        { name: 'Status', type: 'nvarchar' }, { name: 'PaymentState', type: 'nvarchar' }, { name: 'Total', type: 'decimal' }, { name: 'CouponId', type: 'int', key: 'FK' }, { name: 'RowVersion', type: 'rowversion' } ] },
      { id: 'OrderItems', name: 'OrderItems', group: 'Ordering', x: 40, y: 66, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'OrderId', type: 'int', key: 'FK' }, { name: 'VariantId', type: 'int', key: 'FK' },
        { name: 'ProductNameEn', type: 'nvarchar', note: 'snapshot' }, { name: 'UnitPrice', type: 'decimal' }, { name: 'Quantity', type: 'int' }, { name: 'LineTotal', type: 'decimal' } ] },
      { id: 'Payments', name: 'Payments', group: 'Ordering', x: 72, y: 8, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'OrderId', type: 'int', key: 'FK' }, { name: 'Method', type: 'nvarchar' }, { name: 'Status', type: 'nvarchar' },
        { name: 'TransactionReference', type: 'nvarchar' }, { name: 'ReceiptPath', type: 'nvarchar', note: 'private storage' }, { name: 'VerifiedByUserId', type: 'int', key: 'FK' }, { name: 'VerificationNote', type: 'nvarchar' } ] },
      { id: 'OrderStatusHistory', name: 'OrderStatusHistory', group: 'Ordering', x: 72, y: 46, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'OrderId', type: 'int', key: 'FK' }, { name: 'Status', type: 'nvarchar' }, { name: 'ChangedByUserId', type: 'int', key: 'FK' }, { name: 'CreatedAt', type: 'datetime2' } ] },
      { id: 'Coupons', name: 'Coupons', group: 'Ordering', x: 72, y: 76, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'Code', type: 'nvarchar', key: 'UK' }, { name: 'Type', type: 'nvarchar', note: 'Percentage | Fixed | FreeDelivery' }, { name: 'UsedCount', type: 'int', note: 'concurrency token' } ] },
      { id: 'ProductVariants', name: 'ProductVariants', group: 'Catalog', x: 8, y: 100, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'ProductId', type: 'int', key: 'FK' }, { name: 'Sku', type: 'nvarchar', key: 'UK' }, { name: 'Size', type: 'nvarchar', note: 'Single…SuperKing' },
        { name: 'StockOnHand', type: 'int' }, { name: 'StockReserved', type: 'int' }, { name: 'RowVersion', type: 'rowversion' } ] },
      { id: 'Products', name: 'Products', group: 'Catalog', x: 40, y: 104, fields: [
        { name: 'Id', type: 'int', key: 'PK' }, { name: 'Slug', type: 'nvarchar', key: 'UK' }, { name: 'NameEn / NameAr', type: 'nvarchar' }, { name: 'Price', type: 'decimal' }, { name: 'SalePrice', type: 'decimal' }, { name: 'Status', type: 'nvarchar', note: 'Draft | Published | Archived' } ] },
    ],
    relations: [
      { from: 'Users', to: 'Orders', cardinality: '1:N', label: 'places' },
      { from: 'Users', to: 'RefreshTokens', cardinality: '1:N', label: 'sessions' },
      { from: 'Orders', to: 'OrderItems', cardinality: '1:N', label: 'contains' },
      { from: 'Orders', to: 'Payments', cardinality: '1:N', label: 'paid by' },
      { from: 'Orders', to: 'OrderStatusHistory', cardinality: '1:N', label: 'timeline' },
      { from: 'Coupons', to: 'Orders', cardinality: '0..1:N', label: 'applied to' },
      { from: 'ProductVariants', to: 'OrderItems', cardinality: '1:N', label: 'snapshot of' },
      { from: 'Products', to: 'ProductVariants', cardinality: '1:N', label: 'sold as' },
      { from: 'Users', to: 'Payments', cardinality: '0..1:N', label: 'verifies' },
    ],
  },
  {
    projectSlug: 'quran-similarities',
    title: 'Quran Similarities · Verse graph',
    caption: 'Three tables. Each similarity row links two ayahs and stores the precomputed score and the differing words.',
    source: 'backend/models.py (SQLAlchemy)',
    entities: [
      { id: 'surahs', name: 'surahs', group: 'Text', x: 10, y: 30, fields: [
        { name: 'id', type: 'Integer', key: 'PK' }, { name: 'name_ar', type: 'String(100)' }, { name: 'name_en', type: 'String(100)' }, { name: 'ayah_count', type: 'Integer' } ] },
      { id: 'ayahs', name: 'ayahs', group: 'Text', x: 42, y: 30, fields: [
        { name: 'id', type: 'Integer', key: 'PK' }, { name: 'surah_id', type: 'Integer', key: 'FK' }, { name: 'ayah_number', type: 'Integer' }, { name: 'text_ar', type: 'Text' }, { name: 'tafseer', type: 'Text', note: 'nullable' }, { name: 'asbab', type: 'Text', note: 'nullable' } ] },
      { id: 'similarities', name: 'similarities', group: 'Similarity', x: 74, y: 30, fields: [
        { name: 'id', type: 'Integer', key: 'PK' }, { name: 'ayah1_id', type: 'Integer', key: 'FK' }, { name: 'ayah2_id', type: 'Integer', key: 'FK' }, { name: 'similarity_score', type: 'Float' },
        { name: 'matching_words_count', type: 'Integer' }, { name: 'similarity_type', type: 'String(20)', note: 'partial | prefix …' }, { name: 'diff_words', type: 'JSON' } ] },
    ],
    relations: [
      { from: 'surahs', to: 'ayahs', cardinality: '1:N', label: 'contains' },
      { from: 'ayahs', to: 'similarities', cardinality: '1:N', label: 'ayah1 / ayah2' },
    ],
  },
  {
    projectSlug: 'wajbah',
    title: 'Wajbaah · Two stores',
    caption: 'Relational marketplace data in SQL Server (EF Core); chat conversations as documents in MongoDB.',
    source: 'Wajbah_API/Models/*.cs',
    entities: [
      { id: 'Chef', name: 'Chef', group: 'SQL Server', x: 8, y: 10, fields: [
        { name: 'ChefId', type: 'string', key: 'PK', note: 'national ID' }, { name: 'RestaurantName', type: 'string' }, { name: 'Rating', type: 'double' }, { name: 'Wallet', type: 'decimal' } ] },
      { id: 'MenuItem', name: 'MenuItem', group: 'SQL Server', x: 40, y: 10, fields: [
        { name: 'MenuItemId', type: 'int', key: 'PK' }, { name: 'Name', type: 'string' }, { name: 'Category', type: 'string' }, { name: 'HealthyMode', type: 'bool' }, { name: 'Rate', type: 'double' }, { name: 'ChefId', type: 'string', key: 'FK' } ] },
      { id: 'ExtraMenuItem', name: 'ExtraMenuItem', group: 'SQL Server', x: 8, y: 58, fields: [
        { name: 'ExtraMenuItemId', type: 'int', key: 'PK' }, { name: 'Name', type: 'string' }, { name: 'Price', type: 'decimal' }, { name: 'ChefId', type: 'string', key: 'FK' } ] },
      { id: 'Order', name: 'Order', group: 'SQL Server', x: 40, y: 58, fields: [
        { name: 'OrderId', type: 'int', key: 'PK' }, { name: 'Status', type: 'string', note: 'default "Pending"' }, { name: 'SubTotal', type: 'decimal' }, { name: 'DeliveryFees', type: 'decimal' }, { name: 'TotalPrice', type: 'decimal' }, { name: 'Copoun', type: 'string' } ] },
      { id: 'OrderExtraMenuItem', name: 'OrderExtraMenuItem', group: 'SQL Server', x: 24, y: 100, fields: [
        { name: 'OrderId', type: 'int', key: 'PK, FK' }, { name: 'ExtraMenuItemId', type: 'int', key: 'PK, FK' }, { name: 'Quantity', type: 'int' }, { name: 'TotalItem', type: 'decimal' } ] },
      { id: 'Customer', name: 'Customer', group: 'SQL Server', x: 72, y: 58, fields: [
        { name: 'CustomerId', type: 'int', key: 'PK' }, { name: 'Email', type: 'string' }, { name: 'Wallet', type: 'decimal' }, { name: 'Favourites', type: 'string?' } ] },
      { id: 'ItemRateRecord', name: 'ItemRateRecord', group: 'SQL Server', x: 72, y: 10, fields: [
        { name: 'CustomerId', type: 'int', key: 'FK' }, { name: 'MenuItemId', type: 'int', key: 'FK' }, { name: 'Rating', type: 'double' } ] },
      { id: 'Conversation', name: 'Conversation', group: 'MongoDB', store: 'MongoDB', x: 72, y: 100, fields: [
        { name: 'ConversationId', type: 'Guid', key: 'PK' }, { name: 'Participants', type: 'List<string>' }, { name: 'Messages', type: 'List<Message>', note: 'senderId, MessageContent, Created_At' } ] },
    ],
    relations: [
      { from: 'Chef', to: 'MenuItem', cardinality: '1:N', label: 'publishes' },
      { from: 'Chef', to: 'ExtraMenuItem', cardinality: '1:N', label: 'offers' },
      { from: 'Order', to: 'OrderExtraMenuItem', cardinality: '1:N', label: 'includes' },
      { from: 'ExtraMenuItem', to: 'OrderExtraMenuItem', cardinality: '1:N', label: 'ordered as' },
      { from: 'Customer', to: 'Order', cardinality: '1:N', label: 'places' },
      { from: 'Customer', to: 'ItemRateRecord', cardinality: '1:N', label: 'rates' },
      { from: 'MenuItem', to: 'ItemRateRecord', cardinality: '1:N', label: 'rated in' },
      { from: 'Customer', to: 'Conversation', cardinality: 'N:M', label: 'chats (Mongo)' },
    ],
  },
];

/* ───────────── Technology constellation ───────────── */

export const TECH_NODES: readonly TechNode[] = [
  { id: 'csharp', label: 'C#', group: 'language', role: 'Main backend language: ASP.NET Core APIs, domain models and services.' },
  { id: 'python', label: 'Python', group: 'language', role: 'FastAPI services at work and the Arabic NLP pipeline of Quran Similarities.' },
  { id: 'typescript', label: 'TypeScript', group: 'language', role: 'Every Angular frontend, with strict typing end to end.' },
  { id: 'javascript', label: 'JavaScript', group: 'language', role: 'Vanilla DOM work, e.g. the client-side ITI e-commerce demo.' },
  { id: 'aspnet', label: 'ASP.NET Core', group: 'backend', role: 'REST APIs with JWT, policies, validation and RFC 7807 errors (Energy Home, Wajbaah, PharmaLink).' },
  { id: 'dotnet', label: '.NET', group: 'backend', role: 'Runtime and ecosystem behind the C# services and their test projects.' },
  { id: 'fastapi', label: 'FastAPI', group: 'backend', role: 'Production APIs for EXBY.eg, @Job and EXBY.ai; the Quran Similarities backend.' },
  { id: 'rest', label: 'REST APIs', group: 'backend', role: 'Resource design, paging envelopes, status codes and error contracts.' },
  { id: 'signalr', label: 'SignalR', group: 'backend', role: 'Live reporting pushed to the Wajbaah admin dashboard.' },
  { id: 'websockets', label: 'WebSockets', group: 'backend', role: 'Real-time updates such as KYC status tracking.' },
  { id: 'oauth2', label: 'OAuth2', group: 'backend', role: 'Google, Facebook and LinkedIn social login on @Job.' },
  { id: 'jwt', label: 'JWT', group: 'backend', role: 'Access tokens with permission claims and rotating refresh tokens.' },
  { id: 'sqlserver', label: 'SQL Server', group: 'data', role: 'Relational core of Energy Home and Wajbaah: schema design, indexes, concurrency.' },
  { id: 'mysql', label: 'MySQL', group: 'data', role: 'Backend database for EXBY.ai trade analytics.' },
  { id: 'efcore', label: 'EF Core', group: 'data', role: 'Code-first models, configurations, migrations and seeding.' },
  { id: 'sqlalchemy', label: 'SQLAlchemy', group: 'data', role: 'ORM models for surahs, ayahs and similarity pairs.' },
  { id: 'mongodb', label: 'MongoDB', group: 'data', role: 'Document store for Wajbaah chat conversations.' },
  { id: 'angular', label: 'Angular', group: 'frontend', role: 'Dashboards and storefronts: standalone components, signals, i18n and RTL.' },
  { id: 'openai', label: 'OpenAI API', group: 'ai', role: 'Insights on EXBY.ai; GPT-4o-mini as a quiz-generation provider.' },
  { id: 'gemini', label: 'Gemini API', group: 'ai', role: 'Gemini 2.0 Flash as the default quiz-generation provider.' },
  { id: 'rag', label: 'RAG', group: 'ai', role: 'Grounding generated questions in retrieved similar verses.' },
  { id: 'arabic', label: 'Arabic NLP', group: 'ai', role: 'Normalization of diacritics, alef forms and tatweel before comparison.' },
  { id: 'clean', label: 'Clean Architecture', group: 'practice', role: 'Domain / Application / Infrastructure / API layering.' },
  { id: 'solid', label: 'SOLID', group: 'practice', role: 'Small, substitutable services behind interfaces.' },
  { id: 'repo', label: 'Repository Pattern', group: 'practice', role: 'Generic and specific repositories in Wajbaah.' },
  { id: 'testing', label: 'Automated testing', group: 'practice', role: '42 unit + 23 integration tests against a real SQL Server in Energy Home.' },
  { id: 'docker', label: 'Docker', group: 'tooling', role: 'Multi-stage image serving Angular from FastAPI on Hugging Face Spaces.' },
  { id: 'git', label: 'Git', group: 'tooling', role: 'Version control and collaboration across every project.' },
  { id: 'firebase', label: 'Firebase', group: 'tooling', role: 'Listed on the CV as a used third-party platform.' },
];

/** Undirected links: technologies that are used together. */
export const TECH_LINKS: readonly (readonly [string, string])[] = [
  ['csharp', 'aspnet'], ['csharp', 'dotnet'], ['dotnet', 'aspnet'], ['aspnet', 'efcore'], ['efcore', 'sqlserver'], ['aspnet', 'jwt'], ['aspnet', 'signalr'],
  ['aspnet', 'rest'], ['aspnet', 'clean'], ['aspnet', 'repo'], ['aspnet', 'testing'], ['clean', 'solid'], ['repo', 'efcore'], ['aspnet', 'mongodb'],
  ['python', 'fastapi'], ['fastapi', 'rest'], ['fastapi', 'sqlalchemy'], ['fastapi', 'mysql'], ['fastapi', 'oauth2'], ['fastapi', 'openai'],
  ['fastapi', 'docker'], ['sqlalchemy', 'arabic'], ['python', 'arabic'], ['openai', 'rag'], ['gemini', 'rag'], ['arabic', 'rag'],
  ['typescript', 'angular'], ['javascript', 'typescript'], ['angular', 'rest'], ['angular', 'websockets'], ['oauth2', 'jwt'], ['signalr', 'websockets'],
  ['git', 'docker'], ['firebase', 'angular'], ['testing', 'git'],
];

/** Which featured projects / products each technology appears in (by display name). */
export const TECH_USED_IN: Readonly<Record<string, readonly string[]>> = {
  csharp: ['Energy Home', 'Wajbaah', 'PharmaLink'],
  python: ['Quran Similarities', 'EXBY.eg', '@Job', 'EXBY.ai'],
  typescript: ['Energy Home', 'Quran Similarities', 'EXBY.eg', '@Job'],
  javascript: ['E-Commerce demo'],
  aspnet: ['Energy Home', 'Wajbaah', 'PharmaLink'],
  dotnet: ['Energy Home', 'Wajbaah', 'PharmaLink'],
  fastapi: ['Quran Similarities', 'EXBY.eg', '@Job', 'EXBY.ai'],
  rest: ['Energy Home', 'Quran Similarities', 'Wajbaah', '@Job', 'EXBY.eg'],
  signalr: ['Wajbaah'],
  websockets: ['Real-estate tokenization platform'],
  oauth2: ['@Job'],
  jwt: ['Energy Home', 'Wajbaah'],
  sqlserver: ['Energy Home', 'Wajbaah', 'PharmaLink'],
  mysql: ['EXBY.ai'],
  efcore: ['Energy Home', 'Wajbaah'],
  sqlalchemy: ['Quran Similarities'],
  mongodb: ['Wajbaah'],
  angular: ['Energy Home', 'Quran Similarities', 'EXBY.eg', '@Job', 'PharmaLink'],
  openai: ['Quran Similarities', 'EXBY.ai'],
  gemini: ['Quran Similarities'],
  rag: ['Quran Similarities'],
  arabic: ['Quran Similarities', 'Energy Home (bilingual)'],
  clean: ['Energy Home', 'ITI applications'],
  solid: ['Energy Home', 'ITI applications'],
  repo: ['Wajbaah'],
  testing: ['Energy Home'],
  docker: ['Quran Similarities'],
  git: ['All projects'],
  firebase: ['CV skill'],
};
