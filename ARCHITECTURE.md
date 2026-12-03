# GharSe Architecture Design

## Overall Architecture: Modular Monolith

The application uses a modular monolith architecture where all functionality resides in a single FastAPI application, organized by feature area (API routes, services, AI modules). There is no need for separate microservices until real scale requirements justify it.

## Layer Architecture

### 1. Presentation Layer (Frontend)
- React 19 + TypeScript
- Vite build tool
- TanQuery for server-state fetching and caching
- Zustand for UI-local state (preferences, filters, modals)
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for analytics

### 2. API Layer (Backend)
- FastAPI with automatic OpenAPI docs
- API routes grouped by feature (`/api/v1/...`)
- Dependency injection for DB, auth, services
- Pydantic v2 for request/response validation
- JSON responses with consistent format

### 3. Business Logic Layer (Services)
- Reusable services per domain (craving, offer, order, matching, forecasting)
- Each service operates on SQLAlchemy model instances
- Async/await for all DB operations
- Exception handling via AppException hierarchy

### 4. Data Access Layer (SQLAlchemy)
- SQLAlchemy 2.0 ORM with UUID primary keys
- Async session management (`async_sessionmaker`, `AsyncSession`)
- Relationships defined on models
- pgvector for semantic similarity
- JSONB for flexible preference/metadata fields

### 5. Database Layer (PostgreSQL)
- Supabase-hosted PostgreSQL
- pgvector extension for vector similarity
- SQLAlchemy model definitions → Alembic migrations → DB schema
- Connection pooling via SQLAlchemy async engine
- Timezone-aware timestamps (Asia/Kolkata)

## Database Design

### Primary Key Strategy
- All tables use `UUID` primary keys generated via `gen_random_uuid()`
- No auto-increment integers

### Timestamp Strategy
- `created_at`: `TIMESTAMPTZ`, default `now()` timezone-aware
- `updated_at`: `TIMESTAMPTZ`, default `now()` on create, updated on modify

### Money Handling
- `Integer` type for amounts in INR (paise/cents stored as integer)
- No floating-point for financial calculations
- Platform fees, delivery fees, taxes stored separately

### Vector Similarity
- `pgvector` extension enabled
- `Vector(384)` type for 384-dimensional embeddings
- Cosine similarity indexing: `ivfflat` with `lists=100`
- Index: `ix_cravings_embedding ON cravings USING ivfflat (embedding vector_cosine_ops)`

### JSONB Fields (flexible metadata)
- `users.consent_flags`: `jsonb` default `'{}'::jsonb`
- `users.dietary_preferences`: `jsonb` default `'[]'::jsonb`
- `users.cuisine_preferences`: `jsonb` default `'[]'::jsonb`
- `seller.cuisines`: `jsonb` default `'[]'::jsonb`
- `seller.ingredients`: `jsonb` default `'[]'::jsonb`
- `seller.allergens`: `jsonb` default `'[]'::jsonb`
- `offer.ingredients`: `jsonb` default `'[]'::jsonb`
- `offer.allergens`: `jsonb` default `'[]'::jsonb`
- `listing.ingredients`: `jsonb` default `'[]'::jsonb`
- `listing.allergens`: `jsonb` default `'[]'::jsonb`
- `food_drop.ingredients`: `jsonb` default `'[]'::jsonb`
- `food_drop.allergens`: `jsonb` default `'[]'::jsonb`
- `complaint.description`: `Text`
- `order.payload`: not used, but pattern exists
- `inputs_json` (Forecast): `jsonb` stores assumptions

### Indexes
- Primary key indexes on all `id` columns
- Unique indexes on `users.supabase_user_id`, `users.email`, `users.phone`
- Indexes on foreign key columns
- Indexes on enum columns for filtering (`status`, `role`, `verification_status`)
- Indexes on frequently filtered columns (`area_id`, `dish_id`, `customer_id`)
- GIN or IVFFLT vector index on `cravings.embedding`

## Authentication & Authorization Architecture

### Supabase Auth Integration
- **Signup**: POST `/api/v1/auth/signup` → Supabase Auth API
- **Login**: POST `/api/v1/auth/login` → Supabase Auth API (password grant)
- **Refresh**: POST `/api/v1/auth/refresh` → Supabase Auth API (refresh token grant)
- **JWT Verification**: FastAPI dependency `get_current_user_token` verifies token
- **Token payload**: `sub` = supabase_user_id

### Role-Based Access Control
| Role | Permissions |
|------|-----------|
| `CUSTOMER` | Own profile, own orders, own cravings, own complaints, browse offers/clusters, reserve orders |
| `SELLER` | Own dashboard, own offers, own food drops, own orders, approve/reject own clusters |
| `ADMIN` | All of above + manage all users/sellers, approve/reject/suspend sellers, view all complaints, analytics |

### Dependencies
- `get_current_user`: Verifies JWT, looks up user in DB, checks `is_active`
- `require_customer`: Enforces `user.role in [CUSTOMER, ADMIN]`
- `require_seller`: Enforces `user.role in [SELLER, ADMIN]`
- `require_verified_seller`: Enforces `verification_status == APPROVED` and `is_suspended == False`
- `require_admin`: Enforces `user.role == ADMIN`

### Ownership Checks (enforced on every sensitive endpoint)
- Customer can only access their own: profile, orders, cravings, complaints
- Seller can only access their own: kitchen, offers, batches, food drops, orders
- Admin privileges cannot be self-assigned (must be granted by existing admin)

## API Client Architecture (Frontend → Backend)

### TanStack Query Integration
- **Query keys**: `['resource', id]` pattern for caching
- **Stale time**: 30 seconds for dynamic data, 5 minutes for static
- **Refetch on mount**: For order status, notifications
- **Refetch intervals**: Based on data criticality

### API Base URL
- `VITE_API_BASE_URL` environment variable
- Default: `http://localhost:8000` for development
- Production: `https://api.gharse.com`

### Reusable Services
Each service attaches auth tokens, handles errors, and invalidates related queries:

1. `authService`: Login, logout, token refresh, get current user
2. `usersService`: Get profile, update profile, manage addresses
3. `cravingsService`: Parse craving, create craving, list my cravings, trending
4. `clustersService`: List clusters, join cluster, leave cluster, get cluster detail
5. `offersService`: Submit offer, list offers for customer, get offer detail
6. `listingsService`: Create listing, list my listings, get/update listing
7. `foodDropsService`: Create drop, list active drops, get drop detail
8. `ordersService`: Create reservation, list my orders, get order detail, cancel order
9. `batchesService`: Get forecast, confirm batch, list my batches
10. `reviewsService`: Create review, list seller reviews
11. `complaintsService`: Create complaint, list my complaints, admin list
12. `notificationsService`: Fetch notifications, mark as read, mark all as read
13. `paymentsService`: Create payment order, verify webhook, get payout records
14. `integrationsService`: Swiggy MCP status, menu lookup, delivery tracking

### Caching Strategy
- **Query keys** invalidate after mutations affecting same resource
- **Optimistic updates** for local UI state while waiting for server confirmation
- **Stale-while-revalidate** for non-critical data (analytics, profiles)
- **No caching** for financial transactions (always re-fetch)

## AI Intelligence Engine Architecture

### LLM Provider Abstraction
- `app/ai/integrations/llm/provider.py`: Base class + OpenAI + Anthropic implementations
- `get_llm_provider()`: Factory function returning configured provider
- Fallback to deterministic parser when LLM unavailable or times out
- `fallback_used` flag tracks which path was taken

### Craving Parser
- Input: Natural language text (English/Hinglish)
- Output: `ParsedCraving` structured JSON with all fields
- Confidence score (0.0-1.0)
- Fallback parser when LLM times out or fails
- Clearly records whether live model or fallback was used

### Multilingual Embeddings
- `sentence-transformers` model: `intfloat/multilingual-e5-small` (384 dims)
- Normalized embeddings for cosine similarity
- Caching: simple LRU cache (max 1000 entries)
- Generated from: `"{dish} | {cuisine} | {style}"`
- Stored in `cravings.embedding` column
- Used for: Semantic matching, demand clustering

### Semantic Matcher
- Cosine similarity threshold: 0.75 (configurable)
- Find similar cravings even when phrased differently
- Used by clustering service as first pass
- Also used for: "Find similar dishes", "Chef recommendation hints"

### Demand Clustering
- **Hard filters** (must all pass):
  - Diet compatibility
  - Date compatibility (same day)
  - Budget overlap
  - Time window overlap (min 60 minutes)
  - Geographic distance (max 3 km initial radius)
  - Dish similarity (semantic threshold 0.75)
- **Soft scoring**: Combined score from semantic + time + distance
- **Minimum viable demand**: 5 portions initial threshold
- **Incompatible cravings** are never merged just to increase numbers
- **Individual customer identities** never exposed in public demand circles
- **Interested vs Confirmed** demand displayed separately

### Chef Recommendation Engine
- **Eligibility filter**: `verification_status == APPROVED` AND `is_suspended == False`
- **Ranking components** (weights sum to 1.0):
  - Cuisine fit: 30%
  - Distance: 20%
  - Price compatibility: 15%
  - Capacity availability: 15%
  - Rating reliability: 10%
  - Verification freshness: 10%
- **Explainable reasons**: Each recommendation includes specific reasons
- Example: "Recommended because this kitchen specialises in North Indian food, is within the service area and has sufficient capacity."

### Batch Forecasting (Rule-Based)
- **Conversion rate**: 35% default (from historical conversion)
- **Walk-in buffer**: 10% default
- **Cancellation rate**: 5% default
- **Inputs**: Confirmed reservations, pending interest, conversion rate, walk-in buffer, cancel rate, seller capacity
- **Outputs**: Confirmed portions, estimated extra, suggested quantity, range (low/high), confidence
- **Constraints**: Never recommend fewer portions than confirmed reservations; never exceed seller capacity
- **Assumptions stored**: Each forecast records its inputs for audit
- **Advanced ML**: Only introduced when sufficient real historical data available

## External Integrations Architecture

### Swiggy MCP Integration
- Adapter pattern: `app/integrations/swiggy/`
- Base adapter with common error handling, timeout, retry logic
- Actual MCP adapter (when tools available) or simulated adapter
- Status endpoint: `GET /api/v1/integrations/swiggy/status`
- Capabilities returned: LIVE, SIMULATED, DISABLED, ERROR
- Core marketplace remains operational if MCP unavailable

### Payment Gateway Adapter
- Provider-independent architecture
- Module pattern: `app/integrations/payment/`
- Suggested provider: UPI (BharatPe, Razorpay, PayU) or card
- Idempotent webhook processing
- Signed webhook verification
- Payment status tracking
- Refund initiation and status tracking
- Platform commission calculation
- Seller payable calculation
- Payout ledger
- Reconciliation service

### Delivery Provider Adapter
- Provider evaluation for actual integration eligibility
- Support: Pickup, Delivery, Address validation, Delivery fee calculation
- Status tracking with actual provider GPS (or simulated labels)
- Controlled pickup-only pilot before delivery integration

### Notification Provider Adapter
- In-app notifications (persisted in DB)
- Email adapter (SES, SendGrid, etc.)
- Push notification adapter (Firebase, APNs)
- Optional SMS adapter (Twilio)
- Retry handling for failed deliveries
- Delivery logs

## Infrastructure

### Docker
- **Backend Dockerfile**: Python 3.12 + dependencies + uvicorn
- **Docker Compose**: backend + PostgreSQL + pgvector
- **Health checks**: `/health` endpoint
- **Volume mounts**: For development database persistence

### CI/CD
- **GitHub Actions**: On PR, run lint, type checks, tests, build
- **Only deploy after checks pass**
- **Production deployment**: Separate workflow

### Production Hosting
- **Frontend**: Vercel or equivalent
- **Backend**: Render or Railway (or Supabase Functions)
- **Database**: Supabase PostgreSQL
- **Domain**: Custom domain with HTTPS

### Environment Separation
- **Local development**: `.env` with localhost URLs
- **Testing**: Separate test database
- **Staging**: Staging environment variables
- **Production**: Production credentials (never in repo)

## Compliance Architecture

### Indian Food Business Compliance
- **FSSAI verification**: Seller must have valid FSSAI number
- **Food business operator**: Verification workflow
- **E-commerce compliance**: GharSe as platform connecting FBOs with consumers
- **GST**: Tax calculations and reporting
- **Privacy policy**: User data handling
- **Terms of service**: Marketplace rules
- **Refund policy**: Cancellation and refund workflow
- **Complaint handling**: Food quality, hygiene, missing items, late fulfilment

### Data Protection
- **Address restriction**: Customer addresses not exposed publicly
- **Seller documents**: Restricted access (admin/verified seller only)
- **Phone number exposure**: Masked in public views
- **Order information**: Protected by ownership checks
- **Retention policies**: Data not kept indefinitely
- **Audit logs**: All administrative actions recorded

## Roadmap Phases

### Phase One: Foundation
- Database connection (PostgreSQL + Supabase)
- Alembic migrations verification
- Authentication (Supabase JWT)
- Role permissions

### Phase Two: Core Marketplace
- API client (TanStack Query)
- Customer profile & cravings
- Seller profile & verification
- Cravings + clustering
- Offers + reservations

### Phase Three: Transactions
- Order lifecycle
- Cancellations
- Notifications
- Reviews + complaints

### Phase Four: AI Engine
- LLM parser (live)
- Embeddings (real model)
- Semantic matching
- Clustering (real vectors)
- Chef recommendations
- Batch forecasting

### Phase Five: Seller Operations
- Verification workflow
- Listings management
- Food drops
- Batch planner
- Seller analytics

### Phase Six: External Integrations
- Swiggy MCP
- Payments
- Refunds
- Delivery

### Phase Seven: Trust & Compliance
- Security audit
- Privacy policy
- Food safety workflow
- Legal documents

### Phase Eight: Quality & Deployment
- Automated tests
- Performance
- Accessibility
- CI/CD
- Monitoring
- Production readiness