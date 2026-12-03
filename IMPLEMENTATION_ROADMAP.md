# GharSe Implementation Roadmap

This roadmap follows the phased approach outlined in the project specifications, with specific milestones and deliverables.

## SPRINT 1 — FOUNDATION (Weeks 1-2)

### Goals
- Connected PostgreSQL database
- Working authentication
- Role-based permissions
- Alembic migrations verified

### Milestones
- [ ] **1.1** Configure Supabase PostgreSQL with pgvector extension
  - Create Supabase project
  - Enable pgvector extension
  - Get connection string
  - Test connection from FastAPI
- [ ] **1.2** Set environment variables
  - DATABASE_URL
  - SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
  - LLM_PROVIDER, LLM_API_KEY, LLM_MODEL
  - EMBEDDING_MODEL
  - SWIGGY_MCP_ENABLED, etc.
  - Create .env.example with placeholders
- [ ] **1.3** Verify Alembic migrations work
  - `alembic upgrade head` creates all tables
  - Model ↔ migration consistency check
  - Generate fresh migration if models changed
- [ ] **1.4** Test database CRUD operations
  - Create users, sellers, areas, cravings, offers, orders
  - Read operations with filters
  - Update and delete with ownership checks
- [ ] **1.5** Git checkpoint
  - `git checkout -b sprint-1-foundation`
  - Commit all foundation changes
  - Document current state

### Deliverables
- PROJECT_AUDIT.md ✅
- ARCHITECTURE.md ✅
- FRONTEND_BACKEND_MAPPING.md ✅
- PRODUCTION_GAP_ANALYSIS.md ✅
- IMPLEMENTATION_ROADMAP.md ✅
- Database connection configured
- Alembic migrations working
- Authentication endpoints tested (signup/login/refresh)
- Role permissions enforced
- All models validated against migrations

---

## SPRINT 2 — CORE MARKETPLACE (Weeks 3-4)

### Goals
- API client connecting frontend to backend
- Customer profile and cravings flow
- Seller profile and verification
- Shared database (customers and sellers)

### Milestones
- [ ] **2.1** Create API client services
  - `app/services/api_client.py` base class
  - auth service (login, logout, refresh, getMe)
  - users service (profile, addresses, taste memory)
  - cravings service (parse, create, list, trending)
  - clusters service (list, join, leave, detail, offers)
  - offers service (submit, list for customer, seller my offers)
  - listings service (create, list, get, update, delete)
  - food drops service (create, list, toggle, customer view)
  - orders service (create, list mine, get detail, cancel)
  - batches service (forecast, confirm, list my batches)
  - reviews service (create, list seller)
  - complaints service (create, list mine, admin list)
  - notifications service (fetch, mark read)
  - payments service (architecture only, no real gateway yet)
  - integrations service (Swiggy status only)
- [ ] **2.2** Connect frontend to backend APIs
  - Replace mocked Zustand data with TanStack Query fetching
  - Configure VITE_API_BASE_URL
  - Attach authentication tokens to all requests
  - Handle expired sessions (401 → refresh → retry)
  - Invalidate affected queries after mutations
  - Avoid duplicate fetching with cache times
- [ ] **2.3** Implement ownership checks
  - Customer can only access their own: orders, cravings, addresses, profile
  - Seller can only access their own: kitchen, offers, batches, food drops, orders
  - Admin privileges never self-assigned
- [ ] **2.4** Migrate transient UI state to backend
  - Keep Zustand for: UI preferences, filters, open modals, form temp state, non-critical presentation
  - Move: orders, offers, clusters, cravings to backend + TanStack Query
- [ ] **2.5** Test end-to-end customer journey
  - Customer signs up → posts craving → joins cluster → sees offers → reserves portion
  - Seller signs up → sees demand → submits offer → customer reserves
- [ ] **2.6** Git checkpoint and commit

### Deliverables
- API client services created and tested
- Frontend connects to backend (TanStack Query)
- Customer can post craving and join cluster
- Seller can view demand and submit offers
- Ownership checks enforced
- Transient UI state in Zustand, business state in backend
- End-to-end journeys work
- Git checkpoint committed

---

## SPRINT 3 — TRANSACTIONS (Weeks 5-6)

### Goals
- Reliable reservation creation with inventory locking
- Full order lifecycle management
- Concurrent reservation safety
- Order events and notifications

### Milestones
- [ ] **3.1** Implement reservation creation
  - Database transaction (atomic operation)
  - Idempotency key validation (409 on duplicate)
  - Inventory locking (offer.portions_reserved + quantity ≤ portions_total)
  - Atomic quantity updates (offer + cluster counts)
  - Deadline validation (reservation_deadline check)
  - Capacity validation (seller daily capacity)
  - Duplicate request protection
- [ ] **3.2** Implement order lifecycle
  - States: RESERVED → CONFIRMED → PREPARING → READY → (OUT_FOR_DELIVERY or READY_FOR_PICKUP) → FULFILLED
  - Alternative: CANCELLED, REFUNDED
  - State transition validation (only valid transitions allowed)
  - Event recording on every status change (OrderEvent)
  - Concurrent reservation safety (last portion protection)
- [ ] **3.3** Implement cancellations
  - Cancellation deadlines check
  - Eligibility checks (can't cancel fulfilled orders)
  - Inventory restoration (offer.portions_reserved -= quantity)
  - Refund initiation (placeholder until payment gateway)
  - Cancellation records (order status = CANCELLED)
  - Customer and seller notifications
- [ ] **3.4** Order event tracking
  - Automatically create OrderEvent on each status transition
  - Actor identification (user who triggered change)
  - Event time (UTC timestamp)
  - Notes field for human-readable notes
- [ ] **3.5** Notifications integration
  - Create notification on: craving matched, cluster joined, offer received, reservation confirmed, batch confirmed, order status changes, order fulfilled, order cancelled, refund updated, complaint updated
  - Fetch notifications API
  - Mark as read / mark all as read
  - Unread count
- [ ] **3.6** Test concurrent reservations
  - Simulate 5 concurrent requests for last available portions
  - Verify idempotency key prevents double-booking
  - Verify inventory locking prevents overselling
- [ ] **3.7** Git checkpoint and commit

### Deliverables
- Reservation creation with full validation
- Order lifecycle with state transitions and events
- Cancellation with inventory restoration
- Order event tracking
- Notification integration (key events)
- Concurrent reservation safety verified
- Git checkpoint committed

---

## SPRINT 4 — AI ENGINE (Weeks 7-8)

### Goals
- LLM craving parser (live + fallback)
- Multilingual embeddings (sentence-transformers)
- Semantic matching with pgvector
- Demand clustering (real AI)
- Chef recommendation engine
- Batch forecasting (rule-based)

### Milestones
- [ ] **4.1** Configure LLM provider
  - Obtain API key (OpenAI or Anthropic)
  - Set LLM_PROVIDER, LLM_API_KEY, LLM_MODEL in .env
  - Test `get_llm_provider()` returns working instance
  - Test `parse_craving()` with real LLM input
- [ ] **4.2** Test LLM parser with examples
  - "I want ghar ka rajma chawal tomorrow afternoon under 120."
  - "Need Bengali homemade fish curry for two on Saturday."
  - "Looking for Jain food near campus tomorrow evening."
  - Validate structured JSON output
  - Confirm confidence scores
  - Test fallback when LLM times out
- [ ] **4.3** Initialize embedding model
  - Set EMBEDDING_MODEL in .env (default: intfloat/multilingual-e5-small)
  - Test SentenceTransformer loads successfully
  - Test embedding generation for dish descriptions
  - Test caching mechanism (LRU, max 1000 entries)
  - Test generate_craving_embedding() function
- [ ] **4.4** Test semantic matching
  - Generate embedding for new craving
  - Find similar cravings with cosine similarity ≥ 0.75
  - Verify pgvector index is used (ivfflat)
  - Test find_similar_with_scores returns (craving, similarity) tuples
- [ ] **4.5** Test demand clustering
  - Post real cravings to database
  - Run clustering service (find_matching_clusters + create_cluster)
  - Verify hard filters work (diet, date, budget, time, distance)
  - Display interested demand vs confirmed demand separately
  - Never merge incompatible cravings
  - Customer identities anonymized in cluster display
- [ ] **4.6** Test chef recommendations
  - Get approved sellers only
  - Verify multi-criteria ranking (cuisine 30% + distance 20% + price 15% + capacity 15% + rating 10% + verification 10%)
  - Check explainable reasons are generated
  - Test with real cluster data
  - Verify verification status filter (APPROVED only)
- [ ] **4.7** Test batch forecasting
  - Create forecast for real offer
  - Verify inputs: confirmed (from orders), pending (from cluster members not reserved), conversion rate, walk-in buffer, cancel rate, capacity
  - Output: confirmed portions, estimated extra, suggested quantity, range (low/high), confidence
  - Constraint: never fewer than confirmed reservations
  - Constraint: never exceed seller capacity
  - Store assumptions (inputs_json) with each forecast
- [ ] **4.8** AI observability
  - Record: model provider, model version, request duration, success/failure, fallback usage, parsing confidence, matching results, forecast assumptions
  - Do NOT store unnecessary personal information in AI logs
- [ ] **4.9** Git checkpoint and commit

### Deliverables
- LLM parser works (live model + fallback with tracking)
- Embeddings generated and cached
- Semantic matching with pgvector cosine similarity
- Demand clustering with hard filters + interested vs confirmed display
- Chef recommendations with explainable reasons
- Batch forecasting with constraints + assumption storage
- AI observability logging
- Git checkpoint committed

---

## SPRINT 5 — SELLER OPERATIONS (Weeks 9-10)

### Goals
- Full seller verification workflow
- Listings management
- Food drops management
- Batch planner with AI recommendations
- Seller analytics

### Milestones
- [ ] **5.1** Seller onboarding flow
  - POST /api/v1/auth/signup with role=SELLER
  - Create seller profile (kitchen_name, contact, area_id, cuisines, capacity, radius, FSSAI)
  - Document upload and review
  - Pending → approved/rejected workflow
  - Only approved sellers can transact
- [ ] **5.2** Listings management
  - CREATE /api/v1/listings (verified seller only)
  - LIST /api/v1/listings (seller's own items)
  - GET /api/v1/listings/{id} (seller detail)
  - PATCH /api/v1/listings/{id} (seller update own)
  - DELETE /api/v1/listings/{id} (seller delete own)
  - daily_quantity inventory management
  - recurring schedule handling
- [ ] **5.3** Food drops management
  - CREATE /api/v1/food_drops (verified seller only)
  - LIST /api/v1/food_drops (seller's own drops)
  - GET /api/v1/food_drops/{id} (seller detail)
  - PATCH /api/v1/food_drops/{id} (update drop)
  - TOGGLE /api/v1/food_drops/{id}/toggle (active/inactive)
  - Customer view of active drops
  - Reservation deadline enforcement
  - Capacity tracking (batch_quantity vs reserved_quantity)
- [ ] **5.4** Batch planner
  - GET /api/v1/batches/seller/me (list forecasts)
  - GET /api/v1/batches/offers/{offer_id}/forecast (get/new forecast)
  - POST /api/v1/batches/offers/{offer_id}/forecast/recalculate (recalculate)
  - POST /api/v1/batches/{batch_id}/confirm (confirm quantity)
  - AI suggestions from forecaster
  - Capacity constraint enforcement
  - Never confirm below confirmed reservations
- [ ] **5.5** Seller dashboard metrics
  - Incoming demand count
  - Active offers count
  - Confirmed batches count
  - Today's orders count
  - Today's earnings (simulated, clearly labelled)
  - Average rating
  - Upcoming preparations count
  - Recent activity list
- [ ] **5.6** Git checkpoint and commit

### Deliverables
- Seller onboarding flow complete
- Listings CRUD with verification enforcement
- Food drops create/publish/pause/close
- Batch planner with AI recommendations
- Seller dashboard with real metrics
- Git checkpoint committed

---

## SPRINT 6 — EXTERNAL INTEGRATIONS (Weeks 11-12)

### Goals
- Swiggy MCP adapter (actual supported calls or clearly labelled)
- Payment gateway architecture
- Refund service
- Delivery adapter (pickup-only pilot)
- Notification provider adapters

### Milestones
- [ ] **6.1** Swiggy MCP integration
  - Inspect hackathon documentation for available MCP tools
  - Build `app/integrations/swiggy/` adapter package
  - Base adapter with: timeout, retry, rate-limit handling, request IDs, redacted logs, fallback
  - Actual MCP adapter (if tools available) or simulated adapter (clearly labelled)
  - `GET /api/v1/integrations/swiggy/status` returning: LIVE, SIMULATED, DISABLED, ERROR per capability
  - Core marketplace operational if MCP unavailable
  - At least one genuinely useful real MCP workflow where supported
- [ ] **6.2** Payment gateway architecture
  - Create `app/integrations/payment/` module structure
  - payment_service.py, payment_provider.py, refund_service.py, payout_service.py, reconciliation_service.py
  - Provider-independent architecture (swap providers without changing business logic)
  - Payment order creation (simulated until real provider)
  - Server-side payment verification (webhook pattern)
  - Idempotent webhook processing
  - Payment status tracking
  - Refund initiation and status tracking
  - Platform commission + seller payable calculation
  - Payout ledger
  - Clearly label simulations until real provider integrated
  - Never trust frontend success messages
  - Never store raw card data
  - Only mark order paid when server-side evidence exists
- [ ] **6.3** Delivery adapter (pickup-only)
  - Evaluate providers for integration eligibility
  - Support pickup (starting point)
  - Delivery fee calculation (simulated, clearly labelled)
  - Address validation (basic)
  - Delivery assignment (not yet)
  - Order status tracking (simulated labels if no provider)
  - No fake live rider GPS (clearly label simulated tracking)
  - Controlled pickup-only pilot before delivery integration
- [ ] **6.4** Notification provider adapters
  - In-app notifications (already persisted in DB)
  - Email adapter skeleton (SES/SendGrid placeholders)
  - Push notification adapter skeleton (Firebase/APNs placeholders)
  - SMS adapter skeleton (Twilio placeholders)
  - Retry handling for failed deliveries
  - Delivery logs
- [ ] **6.5** Git checkpoint and commit

### Deliverables
- Swiggy MCP adapter with status endpoint
- Payment gateway architecture (simulated until real provider)
- Delivery adapter (pickup-only, clearly labelled)
- Notification provider adapters (skeletons)
- Git checkpoint committed

---

## SPRINT 7 — TRUST AND COMPLIANCE (Weeks 13-14)

### Goals
- Security audit and hardening
- Privacy policy and terms
- Food safety workflow
- Legal documents (refund policy, ToS, privacy policy)

### Milestones
- [ ] **7.1** Security audit
  - Role-based access tested (all endpoints)
  - Private data protected (addresses, documents, phone numbers)
  - Secrets secured (no keys in frontend code)
  - File uploads validated (size, type)
  - CORS allowlist configured for production origins
  - Rate limiting enforcement
  - SQL parameterisation verified (all queries use parameterized queries)
  - Safe exception handling (no stack traces to clients)
  - Dependencies scanned for known vulnerabilities
  - HTTPS enforced in production
  - Backup and restoration tested
- [ ] **7.2** Indian food business compliance
  - FSSAI registration/licensing awareness (verify applicable requirements)
  - E-commerce food business requirements
  - Seller agreements workflow
  - Hygiene declarations (already: seller.hygiene_declaration field)
  - Food handling and preparation controls
  - Ingredients and allergen disclosure (already in models)
  - Batch traceability (via order events + forecasts)
  - Consumer complaints workflow (already: complaint system)
  - Food safety incident handling procedure
  - Applicable consumer protection rules
  - GST and tax obligations (calculation framework)
  - Privacy and data protection (retention policies)
  - Terms of service draft
  - Privacy policy draft
  - Refund and cancellation policy draft
- [ ] **7.3** Create compliance documents
  - SELLER_COMPLIANCE_CHECKLIST.md
  - FOOD_SAFETY_WORKFLOW.md
  - PRIVACY_POLICY_DRAFT.md
  - TERMS_OF_SERVICE_DRAFT.md
  - REFUND_POLICY_DRAFT.md
  - Mark legal drafts for professional review before launch
- [ ] **7.4** Git checkpoint and commit

### Deliverables
- Security audit passed
- Compliance checklists created
- Legal drafts (marked for professional review)
- Git checkpoint committed

---

## SPRINT 8 — QUALITY AND DEPLOYMENT (Weeks 15-16)

### Goals
- Automated test suite (backend, frontend, e2e)
- Performance optimization
- Accessibility review
- CI/CD pipeline
- Monitoring and backup
- Staging deployment
- Production readiness review

### Milestones
- [ ] **8.1** Backend test suite (pytest)
  - Authentication tests (signup, login, refresh, role enforcement)
  - Authorisation tests (ownership checks, role requirements)
  - Model relationship tests (foreign keys, cascades, constraints)
  - Database constraint tests (unique, check constraints)
  - Craving parser tests (LLM + fallback, example inputs)
  - Parser fallback tests (LLM unavailable → deterministic)
  - Embedding generation tests (model loads, caching, vector size)
  - Semantic matching tests (cosine similarity, threshold)
  - Clustering tests (hard filters, interested vs confirmed)
  - Chef recommendation tests (eligibility, ranking, explanations)
  - Batch forecasting tests (inputs, outputs, constraints)
  - Seller verification tests (pending/approved/suspended)
  - Listing management tests (CRUD + ownership)
  - Food drops tests (create, toggle, customer view)
  - Reservation tests (atomic, idempotency, capacity)
  - Order lifecycle tests (transitions, events, status flow)
  - Cancellation tests (deadline, inventory restoration)
  - Review tests (fulfilled-order only, one per order)
  - Complaint tests (all types, severities, status flow)
  - Notification tests (create, mark read, unread count)
  - Payment verification tests (idempotency, webhook pattern)
  - Admin permission tests (can't self-assign, ownership)
  - Concurrent reservation tests (race conditions, last portion)
  - Run tests against isolated test database
  - Generate TEST_REPORT.md

- [ ] **8.2** Frontend test suite (Vitest + React Testing Library)
  - Form validation tests
  - API error state tests
  - Customer journey tests (craving → cluster → offer → reserve)
  - Seller workflow tests (onboarding → dashboard → offers)
  - Authentication tests (login, profile, logout)
  - Empty states, loading states
  - Accessibility review (WCAG issues identified)
  - Bundle size analysis (vite build analyze)

- [ ] **8.3** E2E tests (Playwright)
  - Exact journey: 
    1. Customer logs in
    2. Customer posts a craving
    3. AI extracts the craving
    4. Customer confirms it
    5. Craving enters a demand cluster
    6. Seller logs in from separate browser
    7. Seller sees the cluster
    8. Seller submits an offer
    9. Customer sees the offer
    10. Customer reserves a portion
    11. Seller sees the reservation
    12. Forecast recalculates
    13. Seller prepares the batch
    14. Seller marks it ready
    15. Customer sees the updated status
    16. Customer completes the order
    17. Customer submits a review
  - Test simultaneous reservations for last available portions
  - Run against isolated test database
  - Never use production data for destructive tests

- [ ] **8.4** CI/CD pipeline (GitHub Actions)
  - On pull requests:
    - Install dependencies
    - Run linting (oxlint)
    - Run type checks (TypeScript)
    - Run backend tests (pytest)
    - Run frontend tests (Vitest)
    - Run security/dependency checks
    - Build frontend (vite build)
    - Build backend Docker image
  - Only deploy after relevant checks pass
  - Add deployment workflow for staging

- [ ] **8.5** Performance optimization
  - Analyze bundle size (vite build --analyze)
  - Implement route-based code splitting (dynamic imports)
  - Lazy-load heavy modules (large component chunks)
  - Optimize food images (compression, proper format)
  - Avoid unnecessary rerenders (Zustand subscription review)
  - Cache server data appropriately (TanQuery cache times)
  - Improve accessibility (WCAG review)
  - Test mobile performance (responsive, touch targets)

- [ ] **8.6** Monitoring and backup
  - Health checks (already: /health endpoint)
  - Centralized logs configuration
  - Error reporting (structured logging)
  - Backup procedures (pg_dump test)
  - Restore procedures tested
  - Uptime checks configuration
  - Alerting setup (what triggers alerts)

- [ ] **8.7** Staging deployment
  - Separate staging environment configured
  - Staging DATABASE_URL pointing to staging DB
  - Staging Supabase project (or same with staging prefix)
  - All features tested in staging
  - Smoke test all critical paths

- [ ] **8.8** Production readiness review
  - Complete all sprint deliverables
  - Run full acceptance test suite (from Phase Seventeen spec)
  - Verify all [ ] checkmarks in PRODUCTION_READINESS_REPORT.md
  - No critical blockers remaining
  - Documentation complete (all required deliverables)
  - Team sign-off for production

- [ ] **8.9** Production deployment
  - Deploy to production host (Render/Railway)
  - Configure production environment variables
  - Enable HTTPS domain
  - Monitor first 48 hours
  - Rollback plan ready
  - Post-deployment verification

- [ ] **8.10** Final git checkpoint and documentation
  - Tag release (e.g., v1.0.0-gharse-hackathon)
  - Update ALL documentation files
  - Archive work
  - Celebrate! 🎉

### Deliverables
- Full backend test suite (pytest, all categories)
- Full frontend test suite (Vitest + RTL)
- E2E test suite (Playwright, exact journeys)
- CI/CD pipeline (GitHub Actions)
- Performance optimizations documented
- Accessibility audit completed
- Monitoring & backup configured
- Staging deployed and verified
- Production readiness review passed
- Production deployed
- All documentation updated and complete
- Git tag released

---

## Phase Summary Table

| Phase | Sprint | Focus Area | Duration | Key Deliverable |
|-------|--------|-----------|----------|-----------------|
| 1 | 1 | Foundation | 2 wks | DB connection, auth, migrations |
| 2 | 2 | Core Marketplace | 2 wks | API client, data connection |
| 3 | 3 | Transactions | 2 wks | Order lifecycle, concurrency |
| 4 | 4 | AI Engine | 2 wks | Parser, embeddings, clustering, recommender, forecaster |
| 5 | 5 | Seller Operations | 2 wks | Verification, listings, food drops, dashboard |
| 6 | 6 | External Integrations | 2 wks | Swiggy MCP, payments, delivery, notifications |
| 7 | 7 | Trust & Compliance | 2 wks | Security audit, compliance docs |
| 8 | 8 | Quality & Deployment | 2 wks | Tests, CI/CD, performance, production |