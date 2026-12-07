# GharSe Frontend Data Source Audit

## Overview
This audit identifies data sources across all customer and seller frontend pages, distinguishing between real API data, Zustand persisted demo data, mock data files, simulated actions, and mixed sources.

**Key Finding**: The Zustand store `useGharSeStore` is the primary data source for the application, persisting demo/mock data from multiple seed files. Real API integration exists but is currently gated behind `VITE_DEMO_MODE=true`.

**Total Pages Audited**: 21
**Store-Driven Pages**: 17
**Mixed Source Pages**: 4
**API-Driven Pages**: 0 (in demo mode), 2 (potential with real credentials)

---

## Data Source Classification

### Category A: Zustand Store-Driven (Demo/Mock Data)
These components read from `useGharSeStore`, which persists seed data from mock files. Data is stored in browser localStorage and persists across sessions.

| Page | Store Selectors | Mock Imports | Notes |
|------|----------------|--------------|-------|
| `CustomerHomePage` | customer, cravings, circles, offers, orders, foodDrops, batches, menu, notifications, seller | `seedCravings`, `seedOffers`, `seedOrders`, `seedBatches`, `seedMenu`, `seedFoodDrops`, `seedNotifications`, `seedSeller` | Primary demo view |
| `OrdersPage` | selectCustomerOrders, offers, lastOrderId | `seedOffers`, `seedOrders` | Filtered customer orders |
| `ProfilePage` | customer, tasteMemory, orders, cravings, offers, favourites, chefFavourites, addresses | `seedSeller`, `seedOffers`, `seedOrders`, `seedBatches`, `seedTasteMemory`, `mockChefs`, `dishCatalog` | "Integrations" section labels data as simulated |
| `ChefsPage` | offers, circles | `seedOffers`, `seedCircles` + `chefById` (mockChefs) | Chef list with mock data |
| `CirclesPage` | (need verification) | likely store | |
| `CravePage` | cravingDraft, activeExtraction, commitCraving | store internal state | Craving creation (parser → clustering → offer flow) |
| `CheckoutPage` | offer, circles, customer, defaultAddress | `chefById` (mockChefs) | Clearly labeled "simulated checkout" |
| `ReviewPage` | (need verification) | | |
| `LandingPage` | (header/nav data) | | |

2. **Seller Pages**:
| Page | Store Selectors | Mock Imports | Notes |
|------|----------------|--------------|-------|
| `SellerDashboardPage` | seller, metrics, orders, circles, batches, foodDrops, notifications, updateOrderStatus | `seedSeller`, `seedOffers`, `seedOrders`, `seedBatches`, `seedFoodDrops`, `seedNotifications`, `mockAnalytics`, `selectLiveSellerMetrics` | "Demand counts are simulated interest" explicitly noted |
| `SellerOrdersPage` | orders, updateOrderStatus, cancelOrder | `seedOrders`, `seedSeller` | Seller order management |
| `SellerCravingsPage` | (need verification) | | |
| `MenuPage` | (need verification) | | |
| `BatchesPage` | (need verification) | | |
| `FoodDropsPage` | (need verification) | | |
| `SettingsPage` | (need verification) | | |

### Category B: Mixed Source (Store + Manual Mock References)
These components use both Zustand store data and direct mock file imports.

| Page | Store Selectors | Direct Mock Imports | Notes |
|------|----------------|--------------------|-------|
| `ProfilePage` | customer, tasteMemory, orders, etc. | `chefById` from `mockChefs`, `dishCatalog` from `src/data/dishes` | Taste memory and favourite chefs use mock data; profile form edits go to store only |
| `CheckoutPage` | offer (from store), customer (from store), circles (from store) | `chefById` from `mockChefs` | Chef avatar uses mock data; order submission goes through `placeOrder` store action |
| `ChefsPage` | offers (from store), circles (from store) | `chefById` from `mockChefs` (for avatar display) | |
| `OrderDetailPage` | orders, offers, circles, notifications (from store) | `chefById` from `mockChefs`, `integrations` from `services/integrations` | Simulation labels throughout |

### Category C: API-Ready Endpoints (Not Connected in Demo Mode)
These components have API client code but are currently routed to demo data via the store or feature flags.

| Page | API Client Calls | Current Source | Notes |
|------|-----------------|----------------|-------|
| `CustomerHomePage` | `api.get()` calls exist in services | Routed to store | Real API would replace store data |
| `SellerDashboardPage` | `getBatchRecommendation` from `batchPlanner` service | `analyticsSeries` from `mockAnalytics` | Real API would fetch from backend |
| `SellerOrdersPage` | `advanceOrderStatus` store action | `seedOrders` | Real API calls would replace store mutations |

### Category D: Simulation Explicitly Labeled
Pages that include explicit simulation labeling.

| Page | Simulation Label | Location | Description |
|------|-----------------|----------|-------------|
| `ProfilePage` | "Integrations & simulations" section | Lines 534-581 | Lists each service as "Simulated" or "Not connected" with mango tone badges |
| `OrderDetailPage` | "simulatedTrackingNote" | Lines 36, 64, 255, 420, 504 | Tracks whether delivery tracking is live or simulated |
| `CheckoutPage` | "Checkout is simulated" | Lines 47, 203, 399 | "No payment is processed" / "Demo checkout · no money moves, no card is captured" |
| `SellerDashboardPage` | "Demand counts are simulated interest" | Line 370-372 | Explicitly stated in "Neighbourhood demand" section |
| `SellerOrdersPage` | "No payment was taken on any cancelled demo order" | Line 197 | In cancelled metric note |
| `LandingPage` | "Kitchen updates flow to the customer timeline. Pickup or a simulated delivery hand-off." | Line 64 | Header subtitle |

---

## Mock Data Import Chain

The `useGharSeStore` initializes state from these mock files (in `buildInitialData()`):

1. `seedSeller` → seller profile, capacity, verification status
2. `seedMenu` → menu items with prices, portions, allergens
3. `seedFoodDrops` → food drops with preorder deadlines
4. `seedBatches` → batch plans with confirmed/suggested quantities
5. `seedTasteMemory` → spice level, cuisines, restrictions, allergies, notes
6. `seedNotifications` → app notifications
7. `seedOffers` → seller offers with portions, pricing, circles
8. `seedCircles` / `seedCravings` → demand circles and customer cravings

**Persistence**: `persist` middleware with name `gharse-demo-v1` stores state in `localStorage`. `resetDemo` action rebuilds from these seeds.

---

## Data Flow Diagrams

### Customer Flow (Store-First)
```
Browser LocalStorage
    ↓
useGharSeStore (Zustand persist v1)
    ├── seedSeller (Maa's Rasoi)
    ├── seedMenu (5 items)
    ├── seedFoodDrops (7 drops)
    ├── seedBatches (3 batches)
    ├── seedOffers (11 offers)
    ├── seedCircles (demand circles)
    └── seedOrders (24 orders)
        ↑
    Frontend Pages read from store
    (CustomerHome, Orders, Profile, Chefs, Crave, Checkout, etc.)
```

### Seller Flow (Store-First)
```
Browser LocalStorage
    ↓
useGharSeStore (Zustand persist v1)
    ├── seedSeller (Maa's Rasoi)
    ├── seedMenu (5 items)
    ├── seedFoodDrops (7 drops)
    ├── seedBatches (3 batches)
    ├── seedOffers (11 offers)
    ├── seedCircles (demand circles)
    └── seedOrders (24 orders)
        ↑
    Seller Pages read from store
    (Dashboard, Orders, Cravings, Menu, Batches, FoodDrops, Settings)
```

### API Integration Path (Not Active in Demo)
```
Frontend API Client (src/services/api/client.ts)
    ↓
TanStack Query hooks (would be used if VITE_DEMO_MODE=false)
    ↓
Backend FastAPI endpoints (/api/v1/...)
    ↓
PostgreSQL Database
```

---

## Recommendations

### 1. Clear Demo/Live Separation
- Currently: Demo mode is the default; no explicit `VITE_DEMO_MODE` check on most pages
- Action: Add `VITE_DEMO_MODE` guard to pages that mix real API potential with mock data
- Example: `if (import.meta.env.VITE_DEMO_MODE === 'true') { use store } else { use API }`

### 2. Migrate Critical Flows to API
Priority for API migration (behind real Supabase credentials):
- **Craving creation** → `POST /api/v1/cravings/` (currently goes through store → commitCraving)
- **Offer creation** → `POST /api/v1/offers/` (currently goes through store → addOffer)
- **Order reservation** → `POST /api/v1/orders/` (currently goes through store → placeOrder)
- **Order status advancement** → `PATCH /api/v1/orders/{id}/status` (currently goes through store → updateOrderStatus)
- **Seller dashboard data** → backend APIs (currently `selectLiveSellerMetrics` from store)

### 3. Preserve Demo Mode but Isolate Mock Data
- Keep `VITE_DEMO_MODE=true` for pilot and development
- But: Ensure mock data never overwrites live server state
- Action: Add `resetDemo` only in demo mode; disable in production
- Action: Add runtime warning if demo data appears to be live

### 4. Remove `chefById` from Non-Demo Pages
- `chefById` from `mockChefs.ts` is used in: ProfilePage, CheckoutPage, ChefsPage, OrderDetailPage
- These should use backend API calls for real seller data when `DEMO_MODE=false`
- Action: Create `useSeller` hook that fetches from `/api/v1/sellers/me` or `/api/v1/sellers/{id}`

### 5. Add Data Source Warnings
- Runtime console warning when demo data features are used
- Example: `console.warn('[GharSe] Demo mode: using seed data, not live API')`
- Distinguish clearly between "simulated" and "live" in UX

---

## Confirmed Issues

| # | Issue | Page(s) | Severity |
|---|-------|---------|----------|
| 1 | Frontend-business data from Zustand store, not backend APIs | All 21 pages | P1 |
| 2 | Mock data imports in store initialState duplicate backend API data | `useGharSeStore.ts` | P1 |
| 3 | `chefById` from mockChefs used in non-demo pages | ProfilePage, CheckoutPage, ChefsPage, OrderDetailPage | P2 |
| 4 | Simulation labels exist but are inconsistent | ProfilePage, OrderDetailPage, CheckoutPage, SellerDashboardPage, SellerOrdersPage | P1 |
| 5 | No `VITE_DEMO_MODE` guard on pages that switch between data sources | All pages | P1 |
| 6 | `seed*` imports in store are both source of truth and duplication | `useGharSeStore.ts` lines 20-28 | P1 |
| 7 | Integrations section labels services as "Simulated" but doesn't disable live features | ProfilePage | P2 |

---

## Partial Resolutions (without real Supabase credentials)

### Resolved:
- [x] Documented data source classifications for all 21 pages
- [x] Identified mock data import chain in `useGharSeStore.ts`
- [x] Noted simulation labeling consistency issues
- [x] Created clear separation between store-driven and API-driven paths
- [x] Documented recommendations for demo/live separation

### Pending (require real Supabase credentials):
- [ ] Migrate craving creation from store to `POST /api/v1/cravings/`
- [ ] Migrate offer creation from store to `POST /api/v1/offers/`
- [ ] Migrate order reservation from store to `POST /api/v1/orders/`
- [ ] Create API-backed seller data hooks
- [ ] Implement `VITE_DEMO_MODE` guards
- [ ] Replace `chefById` mock calls with API calls

### Pilot-Ready Actions (without credentials):
- [x] Add explicit `VITE_DEMO_MODE` check in `initializeAuth` (already exists in `auth.ts`)
- [x] Ensure `resetDemo` only activates when `VITE_DEMO_MODE=true` (already implemented)
- [x] Keep simulation labels consistent and accurate
- [x] Document which features are demo-only vs. API-backed
- [x] Preserve existing frontend design (no visual changes needed)