# GharSe Backend Integration Plan

## 1. Current Frontend Architecture

### Framework & Stack
- **React 19** + TypeScript + Vite 8
- **Tailwind CSS** with custom design tokens (coral, mango, sage, berry, ink, cream, brown, peach)
- **Zustand** for state management with localStorage persistence
- **React Router v7** for client-side routing
- **Framer Motion** for animations

### Directory Structure
```
src/
├── app/                    # App shell, router, root layout
├── components/
│   ├── customer/          # Customer-specific components
│   ├── seller/            # Seller-specific components
│   └── shared/            # Shared UI components
├── data/                  # Mock data (to be replaced by API)
│   ├── mockCravings.ts    # Demand circles
│   ├── mockOffers.ts      # Chef offers
│   ├── mockOrders.ts      # Orders
│   ├── mockBatches.ts     # Batch plans
│   ├── mockSeller.ts      # Seller profile, menu, drops, payouts
│   ├── mockAnalytics.ts   # Analytics
│   ├── dishes.ts          # Dish catalogue
│   └── images.ts          # Food photography
├── layouts/               # CustomerLayout, SellerLayout
├── pages/
│   ├── customer/          # 10 customer pages
│   └── seller/            # 10 seller pages
├── services/
│   ├── ai/                # AI extraction (mock)
│   ├── craving/           # Demand matching (mock)
│   ├── forecast/          # Batch planning (mock)
│   └── integrations/      # External adapters (all simulated)
├── store/                 # Zustand store (useGharSeStore)
├── types/                 # TypeScript interfaces
└── utils/                 # Helpers
```

### Existing Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | LandingPage | Public landing with demo stats |
| `/customer` | CustomerHomePage | Home with search, drops, circles, chefs |
| `/customer/crave` | CravePage | Post craving → AI extraction |
| `/customer/crave/review` | ReviewPage | Edit & confirm extracted craving |
| `/customer/circles` | CirclesPage | Browse/join demand circles |
| `/customer/chefs` | ChefsPage | Browse offers & kitchens |
| `/customer/checkout` | CheckoutPage | Reserve portion (simulated) |
| `/customer/orders` | OrdersPage | Order list with filters |
| `/customer/orders/:id` | OrderDetailPage | Order tracking timeline |
| `/customer/profile` | ProfilePage | Profile, taste memory, addresses |
| `/seller` | SellerDashboardPage | Metrics, queue, demand, batches |
| `/seller/cravings` | SellerCravingsPage | Nearby demand circles |
| `/seller/offers/new` | NewOfferPage | Submit chef offer |
| `/seller/batches` | BatchesPage | Batch planner with forecasting |
| `/seller/orders` | SellerOrdersPage | Kitchen order queue |
| `/seller/food-drops` | FoodDropsPage | Limited batch drops |
| `/seller/menu` | MenuPage | Everyday kitchen menu |
| `/seller/analytics` | AnalyticsPage | Revenue, demand, funnel charts |
| `/seller/payouts` | PayoutsPage | Simulated settlement ledger |
| `/seller/settings` | SettingsPage | Kitchen profile, notifications |

---

## 2. Data Requirements by Page

### Customer Pages

| Page | Data Needed | Actions |
|------|-------------|---------|
| Home | Customer profile, food drops, demand circles, offers, orders, taste memory | Search craving, navigate |
| Crave | Customer area | Submit free-text craving |
| Review | Extracted craving, matching circles | Edit fields, confirm craving |
| Circles | Circles, customer cravings, offers for circle | Join/leave circle, view offers |
| Chefs | Offers, chefs, circles (filter) | Filter/sort, view offer, reserve |
| Checkout | Offer, customer addresses, circle | Reserve portion, simulate checkout |
| Orders | Customer orders, offers | Filter, reorder, view detail |
| OrderDetail | Order, chef, circle, offers | Track, cancel, reorder, chat (demo) |
| Profile | Customer, taste memory, orders, cravings, favourites | Edit profile, taste, addresses |

### Seller Pages

| Page | Data Needed | Actions |
|------|-------------|---------|
| Dashboard | Seller profile, metrics, orders, circles, batches, drops, notifications | Advance order status, navigate |
| Cravings | Demand circles, seller profile | Filter/sort, view signal, notify, send offer |
| New Offer | Circles (prefill), seller capacity, images | Create offer (daily/drop) |
| Batches | Batches, seller capacity, recommendations | Plan batch, confirm quantity, export |
| Orders | Seller orders, chef info | Filter, advance status, cancel, export |
| Food Drops | Food drops, seller profile | CRUD drops, toggle active, view details |
| Menu | Menu items, images | CRUD menu, toggle available, send offer |
| Analytics | Analytics series, summary, funnel, complaints | View charts, export CSV |
| Payouts | Payout history, live metrics, bank info | View, export, simulate payout |
| Settings | Seller profile, notifications, integrations | Update profile, toggle notifications, export/reset |

---

## 3. Mock Data to Replace with API

| Mock File | Entities | Replacement Strategy |
|-----------|----------|---------------------|
| `mockCravings.ts` | `seedCircles` (DemandCircle[]) | GET `/api/v1/clusters` |
| `mockOffers.ts` | `seedOffers` (Offer[]) | GET `/api/v1/offers` + seller-specific |
| `mockOrders.ts` | `seedOrders` (Order[]) | GET `/api/v1/orders/mine` (customer) / `/api/v1/sellers/orders` (seller) |
| `mockBatches.ts` | `seedBatches` (BatchPlan[]), `seedTasteMemory` | GET `/api/v1/sellers/batches` |
| `mockSeller.ts` | `seedSeller`, `seedMenu`, `seedFoodDrops`, `seedNotifications`, `PAYOUTS` | Multiple endpoints |
| `mockChefs.ts` | `chefs` (ChefProfile[]) | GET `/api/v1/sellers/public` |
| `mockAnalytics.ts` | Analytics series, summaries | GET `/api/v1/sellers/analytics` |
| `dishes.ts` | `dishCatalog` | GET `/api/v1/dishes` (seeded) |

---

## 4. API Endpoint Mapping

### Authentication (Supabase Auth)
```
POST   /api/v1/auth/signup          # Customer/Seller signup
POST   /api/v1/auth/login           # Login
POST   /api/v1/auth/refresh         # Refresh token
GET    /api/v1/auth/me              # Current user profile
```

### Customer - Cravings
```
POST   /api/v1/cravings/parse       # Parse natural language (LLM)
POST   /api/v1/cravings             # Create confirmed craving
GET    /api/v1/cravings/mine        # List my cravings
GET    /api/v1/cravings/:id         # Get craving detail
PATCH  /api/v1/cravings/:id         # Update craving
DELETE /api/v1/cravings/:id         # Cancel craving
GET    /api/v1/cravings/trending    # Trending cravings
```

### Customer - Clusters (Demand Circles)
```
GET    /api/v1/clusters             # List clusters (with filters)
POST   /api/v1/clusters/:id/join    # Join cluster
POST   /api/v1/clusters/:id/leave   # Leave cluster
GET    /api/v1/clusters/:id         # Cluster detail (aggregated)
GET    /api/v1/clusters/:id/offers  # Offers for cluster
```

### Customer - Offers & Chefs
```
GET    /api/v1/offers               # List offers (with filters)
GET    /api/v1/offers/:id           # Offer detail
GET    /api/v1/chefs                # List chefs (public profiles)
GET    /api/v1/chefs/:id            # Chef public profile
```

### Customer - Orders
```
POST   /api/v1/orders               # Create reservation (idempotent)
GET    /api/v1/orders/mine          # My orders
GET    /api/v1/orders/:id           # Order detail + timeline
POST   /api/v1/orders/:id/cancel    # Cancel order
POST   /api/v1/orders/:id/checkout  # Simulate checkout
```

### Customer - Profile
```
GET    /api/v1/customers/me         # Profile + taste memory
PATCH  /api/v1/customers/me         # Update profile
GET    /api/v1/customers/me/addresses
POST   /api/v1/customers/me/addresses
PATCH  /api/v1/customers/me/addresses/:id
DELETE /api/v1/customers/me/addresses/:id
PATCH  /api/v1/customers/me/taste-memory
```

### Seller - Profile & Verification
```
POST   /api/v1/sellers/register     # Register kitchen
GET    /api/v1/sellers/me           # My seller profile
PATCH  /api/v1/sellers/me           # Update profile
GET    /api/v1/sellers/:id/public   # Public profile
GET    /api/v1/sellers/dashboard    # Dashboard metrics
```

### Seller - Demand & Offers
```
GET    /api/v1/sellers/demand       # Nearby clusters (ranked)
POST   /api/v1/offers               # Submit offer
GET    /api/v1/sellers/offers       # My offers
GET    /api/v1/offers/:id           # Offer detail
PATCH  /api/v1/offers/:id           # Update offer
DELETE /api/v1/offers/:id           # Withdraw offer
```

### Seller - Batches (Batch Planner)
```
GET    /api/v1/sellers/batches              # My batches
GET    /api/v1/offers/:id/forecast          # Forecast for offer
POST   /api/v1/offers/:id/forecast/recalc   # Recalculate forecast
PATCH  /api/v1/offers/:id/capacity          # Update capacity
PATCH  /api/v1/offers/:id/status            # Update batch status
```

### Seller - Orders
```
GET    /api/v1/sellers/orders       # Kitchen orders (with filters)
PATCH  /api/v1/orders/:id/status    # Advance order status
```

### Seller - Food Drops
```
POST   /api/v1/drops                # Create food drop
GET    /api/v1/drops                # My drops
GET    /api/v1/drops/:id            # Drop detail
PATCH  /api/v1/drops/:id            # Update drop
POST   /api/v1/drops/:id/toggle     # Toggle active
```

### Seller - Menu (Everyday Kitchen)
```
POST   /api/v1/listings             # Create listing
GET    /api/v1/listings             # My listings
GET    /api/v1/listings/:id         # Listing detail
PATCH  /api/v1/listings/:id         # Update listing
DELETE /api/v1/listings/:id         # Delete listing
```

### Seller - Analytics & Payouts
```
GET    /api/v1/sellers/analytics    # Analytics (range query)
GET    /api/v1/sellers/payouts      # Payout history
POST   /api/v1/sellers/payouts/request
```

### Admin
```
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/metrics
GET    /api/v1/admin/sellers/pending
GET    /api/v1/admin/sellers/:id
POST   /api/v1/admin/sellers/:id/approve
POST   /api/v1/admin/sellers/:id/reject
POST   /api/v1/admin/sellers/:id/suspend
GET    /api/v1/admin/complaints
PATCH  /api/v1/admin/complaints/:id
```

### Integrations
```
GET    /api/v1/integrations/swiggy/status
```

### Notifications
```
GET    /api/v1/notifications
PATCH  /api/v1/notifications/:id/read
GET    /api/v1/notifications/unread-count
```

---

## 5. Backend Architecture

```
backend/
├── app/
│   ├── main.py                    # FastAPI app factory
│   ├── core/
│   │   ├── config.py              # Settings from env
│   │   ├── security.py            # JWT verification (Supabase)
│   │   ├── dependencies.py        # FastAPI deps (auth, roles)
│   │   ├── exceptions.py          # Custom exceptions
│   │   └── logging.py             # Structured logging
│   ├── database/
│   │   ├── session.py             # SQLAlchemy async session
│   │   ├── base.py                # Base model, UUID mixin
│   │   └── migrations/            # Alembic migrations
│   ├── models/                    # SQLAlchemy models
│   │   ├── user.py
│   │   ├── seller.py
│   │   ├── seller_document.py
│   │   ├── area.py
│   │   ├── dish.py
│   │   ├── craving.py
│   │   ├── cluster.py
│   │   ├── cluster_member.py
│   │   ├── offer.py
│   │   ├── listing.py
│   │   ├── food_drop.py
│   │   ├── order.py
│   │   ├── order_event.py
│   │   ├── review.py
│   │   ├── complaint.py
│   │   ├── forecast.py
│   │   └── notification.py
│   ├── schemas/                   # Pydantic v2 schemas
│   │   ├── auth.py
│   │   ├── user.py
│   │   ├── seller.py
│   │   ├── craving.py
│   │   ├── cluster.py
│   │   ├── offer.py
│   │   ├── order.py
│   │   ├── forecast.py
│   │   ├── listing.py
│   │   ├── admin.py
│   │   └── common.py
│   ├── api/
│   │   ├── router.py              # Main API router
│   │   └── v1/                    # Versioned endpoints
│   │       ├── auth.py
│   │       ├── users.py
│   │       ├── customers.py
│   │       ├── sellers.py
│   │       ├── cravings.py
│   │       ├── clusters.py
│   │       ├── offers.py
│   │       ├── orders.py
│   │       ├── batches.py
│   │       ├── listings.py
│   │       ├── food_drops.py
│   │       ├── reviews.py
│   │       ├── complaints.py
│   │       ├── admin.py
│   │       └── integrations.py
│   ├── services/                  # Business logic
│   │   ├── auth_service.py
│   │   ├── craving_service.py
│   │   ├── matching_service.py
│   │   ├── clustering_service.py
│   │   ├── recommendation_service.py
│   │   ├── offer_service.py
│   │   ├── order_service.py
│   │   ├── batch_service.py
│   │   ├── forecast_service.py
│   │   ├── seller_service.py
│   │   ├── admin_service.py
│   │   └── notification_service.py
│   ├── ai/                        # AI/ML modules
│   │   ├── parser.py              # LLM craving parser
│   │   ├── schemas.py             # Pydantic models for AI
│   │   ├── prompts.py             # System prompts
│   │   ├── embeddings.py          # Sentence Transformers
│   │   ├── semantic_matcher.py    # Vector similarity
│   │   ├── clustering.py          # Demand clustering
│   │   ├── chef_recommender.py    # Weighted chef scoring
│   │   └── batch_forecaster.py    # Rule-based forecasting
│   ├── integrations/
│   │   ├── swiggy/
│   │   │   ├── base.py            # Abstract adapter
│   │   │   ├── adapter.py         # MCP adapter
│   │   │   ├── simulated.py       # Simulated fallback
│   │   │   └── config.py
│   │   ├── llm/
│   │   │   ├── base.py            # LLM provider interface
│   │   │   └── provider.py        # OpenAI/Anthropic/etc
│   │   └── storage/
│   │       └── supabase_storage.py
│   ├── utils/
│   │   ├── geo.py                 # Haversine distance
│   │   ├── dates.py               # Date parsing (IST)
│   │   ├── pagination.py
│   │   └── idempotency.py
│   └── seed/
│       ├── seed.py
│       ├── users.py
│       ├── sellers.py
│       ├── cravings.py
│       ├── offers.py
│       └── orders.py
├── tests/
├── alembic.ini
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 6. Database Design (PostgreSQL + pgvector)

### Core Tables

| Table | Key Fields | Indexes |
|-------|------------|---------|
| `users` | id, supabase_user_id, name, email, phone, role, area_id, dietary_prefs, cuisine_prefs, is_active | supabase_user_id (unique), area_id |
| `sellers` | id, user_id, kitchen_name, contact, area_id, cuisines, daily_capacity, service_radius_km, fssai_number, verification_status, verified_at, document_expiry, hygiene_declaration, rating_average, reliability_score, is_suspended | user_id (unique), area_id, verification_status |
| `seller_documents` | id, seller_id, document_type, storage_path, review_status, reviewed_by, rejection_reason, uploaded_at, expiry_date | seller_id |
| `areas` | id, name, city, state, latitude, longitude | name+city (unique) |
| `dishes` | id, canonical_name, aliases, cuisine, diet, typical_price_min, typical_price_max | canonical_name, cuisine |
| `cravings` | id, customer_id, raw_text, dish_id, dish_text, cuisine, style, diet, budget_min, budget_max, portions, requested_date, time_from, time_to, fulfilment, notes, parse_confidence, embedding (vector), status | customer_id, dish_id, requested_date, status, embedding (ivfflat) |
| `clusters` | id, dish_id, area_id, window_from, window_to, budget_p25, budget_p75, customer_count, total_portions, status | dish_id, area_id, window_from, status |
| `cluster_members` | id, cluster_id, craving_id, joined_at | cluster_id+craving_id (unique) |
| `offers` | id, seller_id, cluster_id, craving_id, price_per_portion, portions_total, portions_reserved, prep_ready_at, pickup_point, delivery_eligible, ingredients, allergens, minimum_batch, reservation_deadline, status | seller_id, cluster_id, status |
| `listings` | id, seller_id, dish_id, name, description, price, photo_url, ingredients, allergens, daily_quantity, active | seller_id, dish_id, active |
| `food_drops` | id, seller_id, listing_id, batch_quantity, reserved_quantity, price, reservation_deadline, fulfilment_window_from, fulfilment_window_to, minimum_batch, status | seller_id, status |
| `orders` | id, customer_id, seller_id, offer_id, food_drop_id, quantity, item_amount, platform_fee, delivery_fee, total_amount, fulfilment_method, pickup_reference, status, idempotency_key | customer_id, seller_id, offer_id, status, idempotency_key (unique) |
| `order_events` | id, order_id, previous_status, new_status, actor_id, event_time, notes | order_id |
| `reviews` | id, order_id, customer_id, seller_id, rating, tags, review_text | order_id (unique), seller_id |
| `complaints` | id, order_id, customer_id, seller_id, complaint_type, severity, description, status, resolution | order_id, seller_id, status |
| `forecasts` | id, offer_id, confirmed, pending, estimated_extra, suggested_quantity, range_low, range_high, confidence, inputs_json | offer_id |
| `notifications` | id, user_id, notification_type, title, message, payload, read | user_id, read |

### Enum Types
- `user_role`: CUSTOMER, SELLER, ADMIN
- `seller_verification`: PENDING, APPROVED, REJECTED, SUSPENDED, EXPIRED
- `craving_status`: DRAFT, POSTED, CLUSTERED, OFFERS_RECEIVED, RESERVED, FULFILLED, CANCELLED, EXPIRED, UNMATCHED
- `cluster_status`: GATHERING, READY, CLOSED
- `offer_status`: SUBMITTED, OPEN, ACCEPTED, BATCH_CONFIRMED, FULFILLED, WITHDRAWN, EXPIRED, REJECTED, CANCELLED
- `order_status`: RESERVED, CONFIRMED, PREPARING, READY, OUT_FOR_DELIVERY, READY_FOR_PICKUP, FULFILLED, CANCELLED, REFUNDED
- `complaint_type`: FOOD_QUALITY, HYGIENE, MISSING_ITEMS, LATE_FULFILMENT, SELLER_CANCELLATION, OTHER

---

## 7. Authentication Approach

### Supabase Auth Integration
1. **Frontend** uses Supabase JS client for signup/login
2. **Access tokens** (JWT) sent as `Authorization: Bearer <token>` header
3. **Backend** verifies JWT using Supabase JWKS endpoint or HS256 secret
4. **Role extraction** from JWT `app_metadata.role` or `user_metadata.role`
5. **FastAPI dependencies**:
   - `get_current_user` → User model
   - `require_customer` → 403 if not CUSTOMER
   - `require_seller` → 403 if not SELLER
   - `require_verified_seller` → 403 if not APPROVED
   - `require_admin` → 403 if not ADMIN

### Security Rules
- Never trust user_id/role from request body
- All authorization from verified JWT
- Row-level security via SQLAlchemy query filters
- Rate limiting on auth endpoints

---

## 8. AI Integration Plan

### 8.1 Craving Parser (LLM)
- **Endpoint**: `POST /api/v1/cravings/parse`
- **Provider**: OpenAI GPT-4o-mini / Anthropic Claude Haiku (configurable)
- **Output**: Structured JSON via Pydantic model
- **Fallback**: Deterministic rule-based parser (current frontend logic)
- **Timeout**: 4 seconds
- **Confidence**: Model returns 0-1 confidence score

### 8.2 Embeddings
- **Model**: `intfloat/multilingual-e5-small` (384 dim) or `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`
- **Text**: `"dish | cuisine | style"` normalized
- **Storage**: pgvector column on `cravings.embedding`
- **Index**: `ivfflat` with `vector_cosine_ops`
- **Caching**: In-memory LRU + DB persistence

### 8.3 Semantic Matching
- **Method**: Cosine similarity via pgvector
- **Threshold**: 0.75 (configurable)
- **Filters**: Diet, date, time overlap (≥60 min), distance (≤3km), budget overlap

### 8.4 Demand Clustering
- **Algorithm**: Hierarchical / DBSCAN on combined score
- **Combined Score**: 0.6×semantic + 0.2×time_overlap + 0.2×proximity
- **Cluster Threshold**: 0.70
- **Min Viable**: 5 portions

### 8.5 Chef Recommendation
- **Formula**: 0.30×cuisine_fit + 0.20×distance + 0.15×price + 0.15×capacity + 0.10×rating + 0.10×verification
- **All components normalized 0-1**

### 8.6 Batch Forecaster
- **Rule-based** (no ML training on synthetic data)
- **Inputs**: confirmed, pending, conversion_rate(0.35), walkin_buffer(0.10), cancel_rate(0.05), capacity
- **Output**: confirmed, estimated_extra, suggested_qty, range_low, range_high, confidence

---

## 9. Swiggy MCP Integration Plan

### Adapter Architecture
```python
# Abstract base
class SwiggyAdapter(ABC):
    @abstractmethod
    async def discover_restaurants(...): ...
    @abstractmethod
    async def lookup_menu(...): ...
    @abstractmethod
    async def track_delivery(...): ...

# Real implementation (when MCP tools available)
class SwiggyMcpAdapter(SwiggyAdapter): ...

# Simulated fallback (current state)
class SimulatedAdapter(SwiggyAdapter): ...
```

### Capabilities (to verify from competition)
- [ ] Restaurant discovery
- [ ] Menu lookup
- [ ] Dish catalogue
- [ ] Price benchmarking
- [ ] Delivery tracking
- [ ] Order placement

### Config Flags
```
SWIGGY_MCP_ENABLED=false
SWIGGY_DISCOVERY_ENABLED=false
SWIGGY_MENU_LOOKUP_ENABLED=false
SWIGGY_TRACKING_ENABLED=false
```

### Status Endpoint
`GET /api/v1/integrations/swiggy/status` → `{ capability: "LIVE" | "SIMULATED" }`

---

## 10. Frontend Integration Strategy

### API Client Structure
```
frontend/src/services/api/
├── client.ts          # Axios instance, interceptors, auth
├── auth.ts
├── cravings.ts
├── clusters.ts
├── offers.ts
├── orders.ts
├── sellers.ts
├── batches.ts
├── listings.ts
├── foodDrops.ts
├── reviews.ts
├── admin.ts
├── notifications.ts
└── integrations.ts
```

### Environment Variable
`VITE_API_BASE_URL` (e.g., `http://localhost:8000/api/v1`)

### Integration Approach
1. Create API service functions matching store actions
2. Replace `useGharSeStore` actions with async API calls
3. Keep optimistic UI updates where appropriate
4. Add loading/error/empty states
5. Preserve all existing UI, animations, styling
6. Use React Query or SWR for server state (optional, can use Zustand + effects)

### Migration Order
1. **Auth** - Connect Supabase, protect routes
2. **Cravings** - Parser → Create → Clusters
3. **Offers** - Seller submit → Customer view
4. **Orders** - Reservation → Status sync
5. **Batches** - Forecast → Confirm
6. **Secondary** - Drops, Menu, Reviews, Admin
7. **Integrations** - Swiggy MCP

---

## 11. Implementation Milestones

### Phase 1: Foundation (Week 1)
- [ ] Repository inspection complete ✓
- [ ] Backend structure created
- [ ] PostgreSQL + pgvector configured
- [ ] Supabase Auth verification
- [ ] Alembic migrations for all models
- [ ] Seed script working

### Phase 2: Core Craving Engine (Week 1-2)
- [ ] LLM parser with structured output
- [ ] Fallback parser
- [ ] Embedding generation + pgvector
- [ ] Semantic matching
- [ ] Demand clustering
- [ ] Craving/Cluster APIs

### Phase 3: Seller Workflows (Week 2)
- [ ] Seller registration + verification
- [ ] Dashboard metrics
- [ ] Demand feed with chef recommender
- [ ] Offer CRUD

### Phase 4: Reservations & Orders (Week 2-3)
- [ ] Idempotent order creation
- [ ] Inventory locking
- [ ] Simulated checkout
- [ ] Status lifecycle + events
- [ ] Customer tracking sync

### Phase 5: Batch Intelligence (Week 3)
- [ ] Forecast service
- [ ] Batch planner API
- [ ] Seller batch confirmation

### Phase 6: Secondary Features (Week 3)
- [ ] Food drops
- [ ] Everyday kitchen listings
- [ ] Reviews & complaints
- [ ] Notifications
- [ ] Admin dashboard
- [ ] Payouts (simulated)

### Phase 7: Swiggy MCP (Week 3-4)
- [ ] Inspect competition MCP tools
- [ ] Implement real adapter where possible
- [ ] Simulated fallback
- [ ] Status endpoint

### Phase 8: Frontend Connection (Week 4)
- [ ] API client layer
- [ ] Connect all customer pages
- [ ] Connect all seller pages
- [ ] Loading/error states
- [ ] E2E demo journey test

### Phase 9: Testing & Demo Prep (Week 4)
- [ ] Unit tests (auth, cravings, matching, orders, forecast)
- [ ] Integration tests (E2E journey)
- [ ] Concurrent reservation test
- [ ] Seed demo data
- [ ] Performance verification
- [ ] Documentation

---

## 12. Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| FastAPI + SQLAlchemy 2.0 | Modern, async, type-safe, great OpenAPI |
| Supabase Auth | Managed auth, JWT, social login ready |
| PostgreSQL + pgvector | Single DB, vector search, no extra infra |
| Pydantic v2 | Fast validation, JSON schema generation |
| Alembic | Version-controlled migrations |
| Rule-based forecasting | Honest about MVP limitations, no fake ML |
| Modular monolith | Simple deployment, clear boundaries |
| Simulated fallbacks | Demo works without external deps |
| Idempotency keys | Safe reservation under concurrency |

---

## 13. Remaining Questions for Implementation

1. **LLM Provider**: OpenAI, Anthropic, or local? (Default: OpenAI GPT-4o-mini)
2. **Embedding Model**: Confirm `multilingual-e5-small` works on target CPU
3. **Swiggy MCP**: What tools are actually exposed in hackathon environment?
4. **Deployment**: Render, Railway, or other? (Default: Render)
5. **Frontend Hosting**: Vercel (existing) - confirm API URL configuration
6. **Database**: Supabase PostgreSQL or self-hosted? (Default: Supabase)

---

## 14. Next Steps

1. Create backend directory structure
2. Set up Python environment, dependencies
3. Configure Supabase project (DB + Auth)
4. Write Alembic migrations
5. Implement auth verification
6. Build craving parser + embeddings
7. Build matching/clustering services
8. Build API endpoints incrementally
9. Connect frontend
10. Test complete journey