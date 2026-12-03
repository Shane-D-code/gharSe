# GharSe Project Audit

## Repository Overview

### Directory Structure
```
ghar_se/
├── backend/                    # Python FastAPI backend
│   ├── app/
│   │   ├── api/                # API routes v1
│   │   ├── ai/                 # AI services (parser, embeddings, clustering, etc.)
│   │   ├── core/               # Config, dependencies, exceptions
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── integrations/       # External integration adapters
│   │   └── services/           # Business logic services
│   ├── alembic/                # Database migrations
│   └── tests/                  # pytest test suite
├── frontend/                   # React + TypeScript frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── data/               # Mock data
│   │   ├── layouts/            # Page layouts
│   │   ├── services/           # Frontend services
│   │   ├── store               # Zustand state management
│   │   ├── types/              # TypeScript types
│   │   └── utils/              # Utility functions
│   ├── vite.config.ts
│   └── tailwind.config.js
├── package.json                # Frontend dependencies
└── .env.example               # Environment variables
```

### Backend Technology Stack
- **Framework**: FastAPI (Python 3.12+)
- **ORM**: SQLAlchemy 2.0 with async support
- **Database**: PostgreSQL (pgvector extension for vector similarity)
- **Migrations**: Alembic
- **LLM**: Provider abstraction (openai/anthropic configured but not implemented)
- **Embeddings**: sentence-transformers
- **Testing**: pytest + httpx AsyncClient

### Frontend Technology Stack
- **Framework**: React 19 + TypeScript
- **Build**: Vite
- **Styling**: Tailwind CSS
- **State**: Zustand with localStorage persistence
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **Routing**: react-router-dom

### Existing Database Models (SQLAlchemy)
All models use UUID primary keys and timezone-aware timestamps:

| Model | Key Fields | Relationships |
|-------|-----------|--------------|
| `User` | id, supabase_user_id, name, email, phone, role, area_id | ↔ Area, ↔ Seller, ↔ Cravings, ↔ Orders, ↔ Reviews, ↔ Complaints, ↔ Notifications |
| `Area` | id, name, city, state, lat, lon | ↔ Users, ↔ Sellers, ↔ Clusters |
| `Seller` | id, user_id, kitchen_name, contact, area_id, cuisines, daily_capacity, service_radius_km, verification_status | ↔ User, ↔ Area, ↔ Documents, ↔ Offers, ↔ Listings, ↔ FoodDrops, ↔ Orders, ↔ Forecasts, ↔ Reviews, ↔ Complaints |
| `SellerDocument` | id, seller_id, document_type, storage_path, review_status | ↔ Seller |
| `Dish` | id, canonical_name, aliases, cuisine, diet, price_min/max | ↔ Cravings, ↔ Clusters, ↔ Listings |
| `Craving` | id, customer_id, raw_text, dish_id, dish_text, cuisine, style, diet, budget_min/max, portions, requested_date, time_from/to, fulfilment, notes, status, embedding | ↔ User, ↔ Dish, ↔ ClusterMembers, ↔ Offers |
| `Cluster` | id, dish_id, area_id, window_from/to, budget_p25/p75, customer_count, total_portions, status | ↔ Dish, ↔ Area, ↔ Members, ↔ Offers |
| `ClusterMember` | id, cluster_id, craving_id, joined_at | ↔ Cluster, ↔ Craving |
| `Offer` | id, seller_id, cluster_id, craving_id, price_per_portion, portions_total, portions_reserved, prep_ready_at, status, kind | ↔ Seller, ↔ Cluster, ↔ Craving, ↔ Orders, ↔ Forecast |
| `Listing` | id, seller_id, dish_id, name, price, photo_url, ingredients, allergens, daily_quantity, active | ↔ Seller, ↔ Dish |
| `FoodDrop` | id, seller_id, listing_id, batch_quantity, reserved_quantity, price, reservation_deadline, fulfilment_window_from/to, status | ↔ Seller, ↔ Listing, ↔ Orders |
| `Order` | id, customer_id, seller_id, offer_id, food_drop_id, quantity, item_amount, platform_fee, delivery_fee, total_amount, fulfilment_method, status, idempotency_key | ↔ User, ↔ Seller, ↔ Offer, ↔ FoodDrop, ↔ Events, ↔ Review, ↔ Complaint |
| `OrderEvent` | id, order_id, previous_status, new_status, actor_id, event_time, notes | ↔ Order |
| `Review` | id, order_id, customer_id, seller_id, rating, tags, review_text | ↔ Order, ↔ User, ↔ Seller |
| `Complaint` | id, order_id, customer_id, seller_id, complaint_type, severity, description, status, resolution | ↔ Order, ↔ User, ↔ Seller |
| `Forecast` | id, offer_id, seller_id, confirmed, pending, estimated_extra, suggested_quantity, range_low/range_high, confidence, inputs_json | ↔ Offer, ↔ Seller |
| `Notification` | id, user_id, notification_type, title, message, payload, read | ↔ User |

### Existing API Routes
- `/api/v1/auth` - Signup, login, refresh, logout
- `/api/v1/users` - Profile, addresses, taste memory, areas
- `/api/v1/cravings` - Parse, create, list, trending, get, update, cancel
- `/api/v1/clusters` - List, join, leave, detail, offers
- `/api/v1/offers` - Submit, list, get, update, withdraw, capacity, status
- `/api/v1/orders` - (partial) create, list, mine, cancel
- `/api/v1/batches` - List my batches, get forecast, recalculate, confirm batch
- `/api/v1/listings` - Create, list, get, update, delete
- `/api/v1/food_drops` - Create, list, get, update, toggle, customer list
- `/api/v1/reviews` - Create, get seller reviews
- `/api/v1/complaints` - Create, list mine, admin list, update
- `/api/v1/integrations` - Swiggy status, list integrations

### Existing AI Services
- **Parser** (`app/ai/parser.py`): LLM + fallback deterministic parser
- **Embeddings** (`app/ai/embeddings.py`): sentence-transformers with caching
- **Semantic Matcher** (`app/ai/semantic_matcher.py`): pgvector cosine similarity
- **Clustering** (`app/ai/clustering.py`): Demand clustering with hard filters
- **Chef Recommender** (`app/ai/chef_recommender.py`): Multi-criteria ranking
- **Batch Forecaster** (`app/ai/batch_forecaster.py`): Rule-based forecasting

### Existing Frontend Store (Zustand)
- `useGharSeStore`: Customer profile, cravings, circles, offers, orders, food drops, batches, notifications
- Persistence: `persist` middleware with name `gharse-demo-v1`
- Demo reset: `resetDemo` action rebuilds from seed data
- State sections: customer, tasteMemory, seller, cravingDraft, activeExtraction, activeCravingId, activeCircleId, lastOrderId, cravings, circles, offers, orders, favourites, chefFavourites, menu, foodDrops, batches, notifications

### Mock Data
- `src/data/mockCravings.ts`: 5 seeded demand circles
- `src/data/mockSeller.ts`: Maa's Rasoi seller profile
- `src/data/mockOrders.ts`: 30+ seed orders with full status history
- `src/data/mockChefs.ts`: Chef data (not fully read)
- `src/data/mockAnalytics.ts`: Static analytics data

### Current Limitations
1. **No connected database**: Uses SQLite/test DB in tests, no real PostgreSQL
2. **No LLM integration**: Parser fallback only, no actual LLM provider
3. **No authentication**: Auth routes exist but call Supabase which isn't configured
4. **No payment gateway**: All payments simulated
5. **No delivery integration**: All tracking simulated
6. **No Swiggy MCP**: Labelled as not_connected
7. **Frontend-state-backend mismatch**: Zustand store is source of truth, not backend
8. **No real seller onboarding**: All sellers are seeded demo data
9. **No notification delivery**: Notifications stored in DB but not delivered
10. **No external integrations**: All simulated or TODO

### Duplicated State
- Frontend Zustand store contains business data (orders, offers, clusters) that should come from backend
- Mock data in frontend duplicates what would come from backend APIs
- Backend models exist but are never connected to running database

### Dependencies Between Features
1. Authentication → User profile → Seller onboarding → Offers → Reservations → Orders → Reviews/Complaints
2. Craving parsing → Clustering → Demand circles → Offers → Reservations → Orders
3. Chef recommendations → Offer submission → Reservation → Order lifecycle
4. Batch forecasting → Batch confirmation → Order preparation → Status tracking
5. Admin operations → Seller verification → Compliance → Trust

### Security Concerns
1. No JWT verification in test environment (mock tokens accepted)
2. No ownership checks enforced across all endpoints
3. CORS configured for localhost but no production origins
4. No rate limiting enforcement
5. No file upload validation for document storage
6. Raw card data handling not implemented (good - simulated only)
7. No input size limits on text fields

### What Works
- SQLAlchemy model definitions
- Alembic migration scaffolding
- API route structure
- Zustand store with persistence
- Frontend UI components
- AI service skeletons (parser, embeddings, clustering, recommender, forecaster)
- Schema definitions (Pydantic models)
- Exception handling framework
- Dependency injection (get_current_user, require_*)

### What Needs Replacement
1. Database connection (test SQLite → real PostgreSQL/Supabase)
2. Authentication (mock → Supabase JWT)
3. AI providers (fallback only → LLM + embeddings)
4. Payment gateway (simulated → real provider)
5. Delivery tracking (simulated → real adapter)
6. Swiggy MCP (not_connected → adapter or clearly labelled fallback)
7. Frontend data fetching (Zustand local → TanStack Query remote)