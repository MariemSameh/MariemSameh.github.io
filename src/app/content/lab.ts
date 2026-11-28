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
  {
    projectSlug: 'pharmalink',
    title: 'PharmaLink · Orders & live updates',
    caption: 'Angular 20 → ASP.NET Core 9 → services & repositories → SQL Server, with Stripe for payments and SignalR hubs pushing every order event.',
    layers: [
      {
        id: 'client',
        name: 'Presentation',
        tech: 'Angular 20',
        responsibility: 'Three apps in one: the customer storefront, the pharmacy dashboard and the admin dashboard, with role-based route guards and a SignalR client for live updates.',
        components: ['Cart & favorites', 'Checkout (card or cash)', 'Pharmacy orders + countdown', 'Admin orders', 'Notifications'],
        rules: ['Orders untouched for 10 / 15 / 30 min (by status) are auto-rejected', 'Item quantity can never exceed stock'],
      },
      {
        id: 'api',
        name: 'API',
        tech: 'ASP.NET Core 9',
        responsibility: 'Controllers and SignalR hubs: role-based authorization (Patient, Pharmacy, Admin), the patient or pharmacy resolved from JWT claims, Swagger and Serilog.',
        components: ['OrdersController', 'CartController', 'NotificationsController', 'FavoritesController', 'OrderHub · StatusChangeHub · AdminHub'],
        rules: ['[Authorize(Roles = "Pharmacy")] on every status change', 'The Stripe webhook is the only anonymous order entry point'],
      },
      {
        id: 'application',
        name: 'Services',
        tech: 'Business logic',
        responsibility: 'OrderService, StripeService and CartService own the rules: stock validation, order creation, the status workflow, refunds and notifications.',
        components: ['OrderService', 'StripeService', 'CartService', 'ServiceResult<T> + ErrorType', 'AutoMapper DTOs'],
        rules: ['Out for delivery only from Pending or Reviewing', 'Cancelling refunds card payments and restocks items'],
      },
      {
        id: 'infrastructure',
        name: 'Data & integrations',
        tech: 'EF Core 9 · Stripe · SendGrid',
        responsibility: 'Repositories over EF Core, the Stripe Checkout and refund APIs, and SendGrid for account e-mails.',
        components: ['Generic + specific repositories', 'Stripe Checkout sessions', 'Stripe webhook verification', 'SendGrid'],
        rules: ['Card orders are created only on checkout.session.completed', 'Prices are charged in EGP'],
      },
      {
        id: 'database',
        name: 'Database',
        tech: 'SQL Server',
        responsibility: 'Drugs, pharmacies and their stock, patients, carts, orders with their lines, favorites and notifications.',
        components: ['Drugs', 'Pharmacies + PharmacyProducts', 'Orders + OrderDetails', 'CartItems', 'Favorites'],
        rules: ['Stock lives per pharmacy and drug (PharmacyProduct)', 'statusLastUpdated stamped on every status change'],
      },
    ],
    trace: {
      title: 'Trace: card checkout → live order',
      steps: [
        { layer: 'client', text: 'The customer chooses card payment; Angular calls POST /api/Orders/CreateCheckoutSession with the delivery fee.' },
        { layer: 'api', text: 'The patient is read from the JWT; StripeService opens a Checkout session (EGP) carrying the account and fee as metadata.' },
        { layer: 'infrastructure', text: 'After payment, Stripe calls /api/Orders/stripe-webhook with checkout.session.completed.' },
        { layer: 'application', text: 'Only now is the order created: lines saved, stock decremented, cart cleared, payment marked approved.' },
        { layer: 'database', text: 'Orders, OrderDetails and PharmacyProducts are updated together.' },
        { layer: 'api', text: 'OrderHub pushes "NewOrder" to the pharmacy\'s group; the dashboard shows it instantly with its countdown.' },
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
    id: 'pl-checkout',
    projectSlug: 'pharmalink',
    method: 'POST',
    path: '/api/Orders/CreateCheckoutSession',
    access: 'Patient (JWT)',
    summary: 'Opens a Stripe Checkout session for the cart. No order exists yet: it is created only when Stripe confirms the payment through the webhook.',
    request: { headers: ['Authorization: Bearer <patient token>'], contentType: 'application/json', body: `{
  "deliveryFee": 25
}` },
    responses: [
      { status: 200, label: 'OK', body: `{
  "sessionId": "cs_test_a1B2…",
  "url": "https://checkout.stripe.com/c/pay/cs_test_a1B2…"
}` },
      { status: 401, label: 'Unauthorized', body: '"Invalid token."' },
    ],
    note: 'StripeSessionRequestDTO and StripeSessionDTO fields are from the source; values are illustrative.',
  },
  {
    id: 'pl-webhook',
    projectSlug: 'pharmalink',
    method: 'POST',
    path: '/api/Orders/stripe-webhook',
    access: 'Stripe (signed event)',
    summary: 'On checkout.session.completed: creates the order and its lines, decrements pharmacy stock, clears the cart and pushes "NewOrder" to the pharmacy over SignalR.',
    request: { headers: ['Stripe-Signature: t=…,v1=…'], contentType: 'application/json', body: `{
  "type": "checkout.session.completed",
  "data": { "object": {
    "id": "cs_test_a1B2…",
    "metadata": { "accountId": "…", "deliveryFee": "25" }
  } }
}` },
    responses: [
      { status: 200, label: 'OK', body: '// order created, payment approved, pharmacy notified' },
      { status: 400, label: 'Bad Request', body: '"Invalid Stripe signature or payload."' },
    ],
    note: 'Event type and metadata keys are from StripeService; the payload is abbreviated and its values are illustrative.',
  },
  {
    id: 'pl-submit',
    projectSlug: 'pharmalink',
    method: 'POST',
    path: '/api/Orders/submit',
    access: 'Patient (JWT)',
    summary: 'Cash on delivery: validates the cart against stock, creates the order, decrements stock, clears the cart and notifies the pharmacy in real time.',
    request: { headers: ['Authorization: Bearer <patient token>'], contentType: 'application/json', body: `{
  "paymentMethod": "Cash"
}` },
    responses: [
      { status: 200, label: 'OK', body: `{
  "orderId": 412,
  "paymentMethod": "Cash",
  "message": "Order submitted successfully from cart."
}` },
      { status: 200, label: 'Card → Stripe', body: `{
  "orderId": 0,
  "paymentMethod": "Card",
  "message": "Stripe payment required."
}` },
      { status: 409, label: 'Conflict', body: `{
  "success": false,
  "errorType": "Conflict",
  "message": "…"
}` },
    ],
    note: 'SubmitOrderRequestDTO, OrderResponseDTO and both messages are from the source; the order id is illustrative.',
  },
  {
    id: 'pl-delivery',
    projectSlug: 'pharmalink',
    method: 'POST',
    path: '/api/Orders/outForDelivery/{orderId}',
    access: 'Pharmacy (JWT)',
    summary: 'Moves an order to Out for delivery (only from Pending or Reviewing), stamps statusLastUpdated and pushes the change to that customer over SignalR.',
    request: { headers: ['Authorization: Bearer <pharmacy token>'] },
    responses: [
      { status: 200, label: 'OK', body: `// SignalR → StatusChangeHub · "ReceiveNotification"
{
  "orderId": 412,
  "status": "OutForDelivery",
  "message": "Ordre #412 is out for delivery.",
  "isRead": false,
  "timestamp": "2025-08-02T14:05:00"
}` },
      { status: 400, label: 'Bad Request', body: '// the order is not Pending or Reviewing' },
    ],
    note: 'Status rule and the notification payload (including its original message text) are from OrderService; ids and time are illustrative.',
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
    projectSlug: 'pharmalink',
    title: 'PharmaLink · Stock, cart & orders',
    caption: 'Stock is modelled per pharmacy and drug, so carts and order lines point at a pharmacy product, never at a drug alone.',
    source: 'PharmaLink_API/Models/*.cs (EF Core 9)',
    entities: [
      { id: 'Patient', name: 'Patient', group: 'People', x: 8, y: 10, fields: [
        { name: 'PatientId', type: 'int', key: 'PK' }, { name: 'Name', type: 'string' }, { name: 'MedicalHistory', type: 'string?' }, { name: 'Allergies', type: 'string?' }, { name: 'AccountId', type: 'string', key: 'FK', note: 'Identity account' } ] },
      { id: 'Order', name: 'Order', group: 'Ordering', x: 40, y: 10, fields: [
        { name: 'OrderID', type: 'int', key: 'PK' }, { name: 'Status', type: 'string', note: 'UnderReview → Reviewing → Pending → OutForDelivery → Delivered' }, { name: 'PaymentMethod', type: 'string' }, { name: 'PaymentStatus', type: 'string' },
        { name: 'SessionId', type: 'string?', note: 'Stripe' }, { name: 'PaymentIntentId', type: 'string?', note: 'refunds' }, { name: 'TotalPrice', type: 'decimal' }, { name: 'PharmacyId', type: 'int', key: 'FK' }, { name: 'PatientId', type: 'int', key: 'FK' } ] },
      { id: 'OrderDetail', name: 'OrderDetail', group: 'Ordering', x: 72, y: 10, fields: [
        { name: 'OrderDetailId', type: 'int', key: 'PK' }, { name: 'OrderId', type: 'int', key: 'FK' }, { name: 'DrugId', type: 'int', key: 'FK' }, { name: 'PharmacyId', type: 'int', key: 'FK' }, { name: 'Quantity', type: 'int' }, { name: 'Price', type: 'decimal' } ] },
      { id: 'CartItem', name: 'CartItem', group: 'Ordering', x: 8, y: 58, fields: [
        { name: 'PatientId', type: 'int', key: 'PK, FK' }, { name: 'DrugId', type: 'int', key: 'PK, FK' }, { name: 'PharmacyId', type: 'int', key: 'FK' }, { name: 'Quantity', type: 'int' }, { name: 'Price', type: 'decimal' } ] },
      { id: 'PharmacyProduct', name: 'PharmacyProduct', group: 'Stock', x: 40, y: 58, fields: [
        { name: 'DrugId', type: 'int', key: 'PK, FK' }, { name: 'PharmacyId', type: 'int', key: 'PK, FK' }, { name: 'Price', type: 'decimal' }, { name: 'QuantityAvailable', type: 'int' }, { name: 'Status', type: 'Product_Status' } ] },
      { id: 'Pharmacy', name: 'Pharmacy', group: 'Stock', x: 72, y: 58, fields: [
        { name: 'PharmacyID', type: 'int', key: 'PK' }, { name: 'Name', type: 'string' }, { name: 'Latitude / Longitude', type: 'double?' }, { name: 'StartHour / EndHour', type: 'TimeOnly?' }, { name: 'Status', type: 'Pharmacy_Status', note: 'Pending by default' } ] },
      { id: 'Drug', name: 'Drug', group: 'Catalog', x: 40, y: 100, fields: [
        { name: 'DrugID', type: 'int', key: 'PK' }, { name: 'CommonName', type: 'string?' }, { name: 'Category', type: 'string?' }, { name: 'ActiveIngredient', type: 'string?' }, { name: 'AlternativesGpID', type: 'int', note: 'groups alternatives' }, { name: 'Contraindications', type: 'string?' } ] },
      { id: 'PatientFavoriteDrug', name: 'PatientFavoriteDrug', group: 'People', x: 8, y: 100, fields: [
        { name: 'PatientId', type: 'int', key: 'PK, FK' }, { name: 'DrugId', type: 'int', key: 'PK, FK' } ] },
    ],
    relations: [
      { from: 'Patient', to: 'Order', cardinality: '1:N', label: 'places' },
      { from: 'Order', to: 'OrderDetail', cardinality: '1:N', label: 'contains' },
      { from: 'Patient', to: 'CartItem', cardinality: '1:N', label: 'holds' },
      { from: 'PharmacyProduct', to: 'CartItem', cardinality: '1:N', label: 'added as' },
      { from: 'PharmacyProduct', to: 'OrderDetail', cardinality: '1:N', label: 'sold as' },
      { from: 'Pharmacy', to: 'PharmacyProduct', cardinality: '1:N', label: 'stocks' },
      { from: 'Drug', to: 'PharmacyProduct', cardinality: '1:N', label: 'offered as' },
      { from: 'Patient', to: 'PatientFavoriteDrug', cardinality: '1:N', label: 'saves' },
      { from: 'Pharmacy', to: 'Order', cardinality: '1:N', label: 'receives' },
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
  { id: 'signalr', label: 'SignalR', group: 'backend', role: 'Live orders and status notifications in PharmaLink; live reporting in Wajbaah.' },
  { id: 'websockets', label: 'WebSockets', group: 'backend', role: 'Real-time updates such as KYC status tracking.' },
  { id: 'oauth2', label: 'OAuth2', group: 'backend', role: 'Google, Facebook and LinkedIn social login on @Job.' },
  { id: 'jwt', label: 'JWT', group: 'backend', role: 'Access tokens with permission claims and rotating refresh tokens.' },
  { id: 'stripe', label: 'Stripe', group: 'backend', role: 'Checkout sessions, signed webhooks and refunds in PharmaLink; orders exist only after payment succeeds.' },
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
  ['csharp', 'aspnet'], ['csharp', 'dotnet'], ['dotnet', 'aspnet'], ['aspnet', 'efcore'], ['efcore', 'sqlserver'], ['aspnet', 'jwt'], ['aspnet', 'stripe'], ['stripe', 'signalr'], ['aspnet', 'signalr'],
  ['aspnet', 'rest'], ['aspnet', 'clean'], ['aspnet', 'repo'], ['aspnet', 'testing'], ['clean', 'solid'], ['repo', 'efcore'], ['aspnet', 'mongodb'],
  ['python', 'fastapi'], ['fastapi', 'rest'], ['fastapi', 'sqlalchemy'], ['fastapi', 'mysql'], ['fastapi', 'oauth2'], ['fastapi', 'openai'],
  ['fastapi', 'docker'], ['sqlalchemy', 'arabic'], ['python', 'arabic'], ['openai', 'rag'], ['gemini', 'rag'], ['arabic', 'rag'],
  ['typescript', 'angular'], ['javascript', 'typescript'], ['angular', 'rest'], ['angular', 'websockets'], ['oauth2', 'jwt'], ['signalr', 'websockets'],
  ['git', 'docker'], ['firebase', 'angular'], ['testing', 'git'],
];

/** Which featured projects / products each technology appears in (by display name). */
export const TECH_USED_IN: Readonly<Record<string, readonly string[]>> = {
  csharp: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  python: ['Quran Similarities', 'EXBY.eg', '@Job', 'EXBY.ai'],
  typescript: ['Energy Home', 'PharmaLink', 'Quran Similarities', 'EXBY.eg', '@Job'],
  javascript: ['E-Commerce demo'],
  aspnet: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  dotnet: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  fastapi: ['Quran Similarities', 'EXBY.eg', '@Job', 'EXBY.ai'],
  rest: ['Energy Home', 'PharmaLink', 'Quran Similarities', 'Wajbaah', '@Job', 'EXBY.eg'],
  signalr: ['PharmaLink', 'Wajbaah'],
  websockets: ['Real-estate tokenization platform'],
  oauth2: ['@Job'],
  jwt: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  sqlserver: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  mysql: ['EXBY.ai'],
  efcore: ['Energy Home', 'PharmaLink', 'Wajbaah'],
  sqlalchemy: ['Quran Similarities'],
  mongodb: ['Wajbaah'],
  angular: ['Energy Home', 'PharmaLink', 'Quran Similarities', 'EXBY.eg', '@Job'],
  openai: ['Quran Similarities', 'EXBY.ai'],
  gemini: ['Quran Similarities', 'PharmaLink (team)'],
  rag: ['Quran Similarities'],
  arabic: ['Quran Similarities', 'Energy Home (bilingual)'],
  clean: ['Energy Home', 'ITI applications'],
  solid: ['Energy Home', 'ITI applications'],
  repo: ['PharmaLink', 'Wajbaah'],
  testing: ['Energy Home'],
  docker: ['Quran Similarities'],
  git: ['All projects'],
  stripe: ['PharmaLink'],
  firebase: ['CV skill'],
};
