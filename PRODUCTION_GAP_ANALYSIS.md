# GharSe Production Gap Analysis

This document identifies all gaps between the current prototype state and production readiness, categorized by priority and implementation complexity.

## CRITICAL GAPS (Must fix before any declaration of production readiness)

### 1. Database Connection
- **Current**: Tests use create_async_engine with ephemeral in-memory setup; no persistent PostgreSQL
- **Required**: Supabase-hosted PostgreSQL with pgvector extension enabled
- **Blocker**: All CRUD operations are against non-persistent data
- **Fix**: Configure DATABASE_URL env var, run Alembic migrations, verify table creation

### 2. Authentication & Authorization
- **Current**: Auth routes exist but call Supabase API which isn't configured; test uses mock tokens
- **Required**: 
  - Working Supabase project with email/phone auth
  - JWT verification with correct issuer/audience
  - Role enforcement (customer/seller/admin)
  - Ownership checks on all sensitive endpoints
- **Blocker**: Without this, no multi-user isolation possible
- **Fix**: Set up Supabase, configure SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

### 3. LLM AI Provider
- **Current**: Parser falls back to deterministic rules; LLM provider abstraction exists but not implemented
- **Required**: 
  - OpenAI or Anthropic API key configured
  - `get_llm_provider()` returns working provider
  - `fallback_used` flag correctly set
- **Blocker**: Craving parsing cannot use live LLM, limiting quality
- **Fix**: Obtain API key, configure LLM_PROVIDER and LLM_API_KEY in .env

### 4. Payment Gateway
- **Current**: All payments simulated; frontend shows simulated checkout
- **Required**: 
  - Registered payment provider (Razorpay, PayU, BharatPe UPI, etc.)
  - Idempotent payment order creation
  - Server-side payment verification (webhook)
  - Refund initiation and status tracking
  - Platform commission + seller payable calculation
- **Blocker**: Cannot process real transactions
- **Fix**: Choose provider, integrate adapter, test in staging

### 5. Delivery & Logistics
- **Current**: Simulated rider tracking; no real delivery provider
- **Required**: 
  - Provider evaluated for integration eligibility
  - Pickup support (starting point)
  - Delivery fee calculation
  - ETA estimation (or simulated labels)
  - Order status tracking with real provider
- **Blocker**: No end-to-end order fulfilment
- **Fix**: Start with pickup-only pilot, then evaluate delivery providers

### 6. Swiggy MCP Integration
- **Current**: Labelled as "not_connected"; all capabilities SIMULATED
- **Required**: 
  - Actual MCP tools available (inspect hackathon docs)
  - Adapter with real tool calls
  - Status endpoint correctly reports LIVE/SIMULATED/DISABLED
  - Core marketplace operational if MCP unavailable
- **Blocker**: Cannot claim Swiggy integration without actual tools
- **Fix**: Inspect available MCP tools, build adapter or keep clearly labelled

## HIGH PRIORITY GAPS (Must fix for functional marketplace)

### 7. API Client (TanStack Query)
- **Current**: All data from Zustand localStorage; no remote fetching
- **Required**: 
  - API client services (auth, users, cravings, clusters, offers, orders, etc.)
  - Authentication token attachment
  - Expired session handling (401 → refresh → retry)
  - 401/403 error handling
  - API error handling with user-friendly messages
  - Network error handling
  - Request cancellation support
  - Duplicate fetching avoidance
  - Appropriate caching
  - Query invalidation after mutations
- **Blocker**: Frontend cannot connect to backend
- **Fix**: Create reusable services, integrate with TanStack Query

### 8. Frontend-Backend Data Connection
- **Current**: Zustand store is source of truth for all data
- **Required**: 
  - Move business-critical state to backend (orders, offers, clusters, cravings)
  - Keep Zustand for: UI preferences, temporary form state, filters, open modals, local interactions, non-critical presentation state
  - Use TanQueryQueryCache for server data
  - No separate competing sources of truth
- **Blocker**: Duplicate state sources cause inconsistencies
- **Fix**: Migrate data fetching to TanStack Query, keep store for transient UI state

### 9. Seller Verification Workflow
- **Current**: All sellers are seeded as `verified: true, verificationStatus: 'approved'`
- **Required**: 
  - Seller registration flow (POST /auth/signup with role=SELLER)
  - Kitchen profile creation
  - FSSAI number collection
  - Document upload and review
  - Admin approval workflow (pending → approved/rejected)
  - Verification status enforcement (only approved sellers can transact)
- **Blocker**: No way to distinguish real sellers from demo
- **Fix**: Implement registration → verification → approval pipeline

### 10. Order Lifecycle & State Transitions
- **Current**: Frontend `updateOrderStatus` mutates local Zustand store only
- **Required**: 
  - Backend-managed status transitions with validation
  - Valid transitions: RESERVED→CONFIRMED→PREPARING→READY→(OUT_FOR_DELIVERY or READY_FOR_PICKUP)→FULFILLED
  - Alternative: CANCELLED, REFUNDED
  - Event recording on every transition
  - Idempotent operations (idempotency_key on orders)
  - Concurrent reservation safety (last portion protection)
- **Blocker**: No centralized state management; frontend alone controls transitions
- **Fix**: Implement transition validation in backend services

### 11. Craving Clustering (Real AI)
- **Current**: Mock circles with seeded data; clustering service exists but not connected to real database
- **Required**: 
  - Real cravings posted to database
  - Embeddings generated (sentence-transformers)
  - Semantic matching with pgvector cosine similarity
  - Hard-filter clustering (diet, date, budget, time, distance)
  - Display interested vs confirmed demand separately
  - Never expose individual customer identities in public circles
- **Blocker**: No end-to-end craving→cluster flow
- **Fix**: Connect parser → embedding → clustering → frontend display

### 12. Chef Recommendations (Real Ranking)
- **Current**: Mock seller data; recommender exists but not connected to live data
- **Required**: 
  - Approved sellers only in recommendations
  - Multi-criteria ranking (cuisine, distance, price, capacity, rating, verification)
  - Explainable reasons for each recommendation
  - Dynamic ranking based on real cluster data
- **Blocker**: Sellers cannot be matched with real demand
- **Fix**: Connect chef_recommender to real clusters + approved sellers

### 13. Batch Forecasting (Rule-Based)
- **Current**: Forecaster exists but needs offer_id from real offers
- **Required**: 
  - Forecast creation tied to real offers
  - Confirmed portions from actual reservations
  - Pending interest from cluster members not yet reserved
  - Conversion rate from historical data
  - Capacity constraints enforced
  - Never recommend fewer than confirmed portions
  - Never exceed seller capacity
  - Store assumptions with each forecast
- **Blocker**: Sellers cannot plan based on real data
- **Fix**: Connect forecaster to real offers + reservations

## MEDIUM PRIORITY GAPS (Importive for production but not blocking MVP)

### 14. Notification System
- **Current**: Notifications created in DB but no API to fetch them
- **Required**: 
  - Fetch notifications API endpoint
  - Mark as read / mark all as read
  - Unread count
  - Notification preferences per user
  - Event-driven creation (craving matched, offer received, etc.)
  - Email adapter (optional)
  - Push notification adapter (optional)
  - SMS adapter (optional)
  - Retry handling for failed deliveries
- **Blocker**: Users don't see marketplace events
- **Fix**: Create notification API endpoints + preference system

### 15. Admin Dashboard
- **Current**: Partial metrics in admin_service.py; no dedicated API routes beyond complaints
- **Required**: 
  - Total users, active customers, sellers
  - Pending/approved verification counts
  - Active cravings count
  - Demand clusters count
  - Offers count
  - Reservations count
  - Completed orders count
  - Revenue metrics
  - Cancellation rate
  - Complaints count
  - Seller verification management (approve/reject/suspend/reinstate)
  - Listing moderation
  - All complaint management
  - Audit records for all admin actions
- **Blocker**: Admins cannot manage the marketplace
- **Fix**: Complete admin API routes + ownership checks

### 16. Seller Onboarding Flow
- **Current**: No API for seller registration beyond auth signup
- **Required**: 
  - POST /sellers/register (kitchen_name, contact, area_id, cuisines, capacity, radius, FSSAI)
  - Document upload endpoint
  - Verification status tracking
  - Pending approval workflow
  - Seller dashboard with real metrics
- **Blocker**: No way for new sellers to join marketplace
- **Fix**: Implement full onboarding pipeline

### 17. Food Photography & Image Management
- **Current**: photo_url stored as string; no upload endpoint
- **Required**: 
  - Supabase Storage integration
  - Image upload endpoint (presigned URL)
  - Image deletion
  - Default placeholders for missing images
  - Image validation (size, type, dimensions)
- **Blocker**: Sellers cannot add food images
- **Fix**: Integrate Supabase Storage, create upload endpoints

### 18. Real Analytics (Database-Driven)
- **Current**: Frontend uses mockAnalytics constant
- **Required**: 
  - Customer metrics from actual DB records
  - Seller metrics from actual DB records
  - Marketplace metrics from actual orders/complaints
  - 7-day, 30-day, 90-day views
  - Historical data vs current metrics vs predictive estimates
  - Clearly separated categories
- **Blocker**: Dashboards show simulated data
- **Fix**: Build analytics queries from persisted records

### 19. Complaints Workflow
- **Current**: Complaint creation exists; workflow is basic
- **Required**: 
  - All complaint types (food quality, hygiene, missing items, late fulfilment, seller cancellation, other)
  - Severity levels (low, medium, high, critical)
  - Status flow (OPEN → IN_REVIEW → RESOLVED/REJECTED)
  - Critical severity → seller suspension
  - Admin review and resolution
  - Escalation workflow
  - Customer notification on complaint status
- **Blocker**: No structured complaint resolution
- **Fix**: Complete complaint workflow with all statuses and notifications

### 20. Reviews Workflow
- **Current**: Review creation exists with ownership check + fulfilled-order check
- **Required**: 
  - One review per eligible order (already: unique constraint on order_id)
  - Seller rating update from actual reviews
  - Review retrieval by seller
  - Customer review history
- **Blocker**: Reviews don't update seller metrics dynamically
- **Fix**: Ensure rating/review_count updates on creation (already partially implemented)

### 21. Idempotency & Concurrency
- **Current**: Order idempotency_key exists in model but not enforced in all paths
- **Required**: 
  - Unique constraint on idempotency_key (already present)
  - 409 Conflict on duplicate idempotency key
  - Concurrent reservation safety (last portion protection)
  - Atomic inventory updates (offer.portions_reserved + order.quantity ≤ offer.portions_total)
  - Transactional order creation
- **Blocker**: Race conditions can oversell inventory
- **Fix**: Implement SELECT FOR UPDATE or equivalent locking

### 22. Geographic & Distance Calculations
- **Current**: haversine_distance utility exists; some scores hardcoded (0.5, 1.0 km)
- **Required**: 
  - All distance calculations use haversine with real coordinates
  - Service radius checks against seller.service_radius_km
  - Area coordinates stored (latitude/longitude)
  - Distance-based filtering in clustering and recommendations
- **Blocker**: Some distance scores are placeholders
- **Fix**: Ensure all distance uses haversine with proper coordinates

### 23. Budget & Price Compatibility
- **Current**: Some price comparisons exist; seller_typical_price hardcoded to 150
- **Required**: 
  - Real seller price data from their listings/offers
  - Budget range overlap checks
  - Price compatibility scoring
  - Dynamic typical price calculation
- **Blocker**: Price recommendations are arbitrary
- **Fix**: Calculate from seller's actual offerings

## LOW PRIORITY GAPS (Nice-to-have for MVP)

### 24. Email/Push/SMS Notifications
- Optional until core marketplace functions

### 25. Advanced ML Forecasting
- Rule-based initially; ML only when sufficient data

### 26. Bundle Optimization
- Code splitting, image optimization after core functions

### 27. Accessibility Audit
- Review WCAG compliance after MVP

### 28. Depndency Vulnerability Scanning
- Regular maintenance task

### 29. Backup & Restore Procedures
- pg_dump + restore tested

### 30. Monitoring & Error Reporting
- Structured logging (already have basic logging)
- Health checks (already have /health)
- Centralized logs (future)

### 31. Deployment Documentation
- After production deployment is set up

### 32. Rollback Documentation
- After production deployment is set up

## EXTERNAL DEPENDENCIES (Credentials/Access Required)

| Dependency | Source | Status | Notes |
|-----------|--------|--------|-------|
| Supabase Project | supabase.com | ❌ Not set up | Need URL + anon key + service role key |
| LLM API Key | openai.com or anthropic.com | ❌ Not set up | Need API key for live parsing |
| Payment Provider | razorpay.com/payu.com/etc | ❌ Not integrated | Choose and register |
| Delivery Provider | evaluated case-by-case | ❌ Not integrated | Start pickup-only |
| Swiggy MCP Tools | hackathon docs | ❓ Unknown | Inspect available tools |
| Supabase Storage | supabase.com | ❌ Not configured | For food photography |

## IMPLEMENTATION ORDER RECOMMENDATION

Based on criticality, implement in this order:

1. **Database connection** + Alembic migrations verification
2. **Supabase Auth** configuration + JWT verification
3. **API client** (TanStack Query services) 
4. **Frontend data connection** (move from Zustand to backend APIs)
5. **Authentication enforcement** (role checks on all endpoints)
6. **Craving parser** (LLM + fallback, with fallback_used tracking)
7. **Embedding generation** + semantic matching
8. **Demand clustering** (real AI clusters, interested vs confirmed)
9. **Chef recommendations** (real ranking with explanations)
10. **Batch forecasting** (real inputs from database)
11. **Order lifecycle** (backend-managed transitions + idempotency)
12. **Seller verification** (registration → approval pipeline)
13. **Payments** (gateway adapter, simulated until real provider)
14. **Delivery** (pickup-only pilot first)
15. **Notifications** (API endpoints + preferences)
16. **Admin dashboard** (full management)
17. **Compliance** (FSSAI, legal docs, policies)
18. **Performance** (indexes, pagination, caching)
19. **Tests** (automated suite)
20. **Deployment** (Docker, CI/CD, staging → production)