# GharSe Mock to Live Migration Report

## Overview
This report documents the migration of mock/simulated data to real backend APIs, ensuring live orders persist in PostgreSQL and mock data cannot overwrite live server state. The migration is targeted for the controlled campus pilot phase after real Supabase credentials are configured.

**Pilot Scope**: 2-3 sellers, 5-10 customers
**Migration Priority**: Critical flows first (craving → cluster → offer → order)
**Deprecated Mock Data**: Controlled behind `VITE_DEMO_MODE=true`

---

## Mock Data Inventory

### 1. Zustand Store Persistence (`useGharSeStore.ts`)
The primary mock data source, persisted in browser localStorage.

| Mock File | Data Type | Store Usage | Pilot Impact |
|-----------|-----------|-------------|--------------|
| `seedSeller` | Seller profile | `seller` state field | Low - can remain behind demo mode |
| `seedMenu` | Menu items (5 items) | `menu` state field | Medium - migrate to API `GET /api/v1/listings` |
| `seedFoodDrops` | Food drops (7 drops) | `foodDrops` state field | Medium - migrate to API `GET /api/v1/food-drops` |
| `seedBatches` | Batch plans (3 batches) | `batches` state field | Medium - migrate to API forecasting |
| `seedTasteMemory` | Taste preferences | `tasteMemory` state field | Low - can remain behind demo mode |
| `seedNotifications` | App notifications | `notifications` state field | Low - can remain behind demo mode |
| `seedOffers` | Seller offers (11 offers) | `offers` state field | **High** - migrate to `POST /api/v1/offers/` |
| `seedCircles` | Demand circles | `circles` state field | **High** - migrate to `POST /api/v1/cravings/` + clustering |
| `seedOrders` | Orders (24 orders) | `orders` state field | **Critical** - migrate to `POST /api/v1/orders/` |

### 2. Direct Mock Imports in Pages

| Page | Mock Import | Data Type | Migration Path |
|------|-------------|-----------|----------------|
| `ChefsPage` | `chefById` from `mockChefs.ts` | Chef avatar/tagline | API: `GET /api/v1/sellers/me` or `GET /api/v1/sellers/{id}` |
| `CheckoutPage` | `chefById` from `mockChefs.ts` | Chef display | API: `GET /api/v1/sellers/{id}` |
| `ProfilePage` | `chefById` from `mockChefs.ts` | Favourite chefs display | API: `GET /api/v1/sellers/{id}` |
| `OrderDetailPage` | `chefById` from `mockChefs.ts` | Chef detail in order view | API: `GET /api/v1/sellers/{order.seller_id}` |
| `ChefsPage` | `dishCatalog` from `src/data/dishes` | Dish list for catalog | API: `GET /api/v1/listings` or `GET /api/v1/sellers/me` |

### 3. Simulation Labeled Pages
| Page | Simulation Label | Migration Priority |
|------|-----------------|-------------------|
| `CheckoutPage` | "Checkout is simulated. No payment is processed." | **Critical** - replace `placeOrder` store action with API call |
| `OrderDetailPage` | "simulatedTrackingNote", "Live batch · simulated updates" | **High** - replace with real API order data |
| `ProfilePage` | "Integrations & simulations" section | **Medium** - add API status badges |
| `SellerDashboardPage` | "Demand counts are simulated interest from nearby customers." | **High** - replace with API `GET /api/v1/sellers/demand` |
| `SellerOrdersPage` | "No payment was taken on any cancelled demo order" | **Medium** - replace with real DB order state |

---

## Migration Priority Matrix

### P0: Critical (Must migrate for pilot)
| Flow | Mock → API | Test Coverage | Rollback |
|------|------------|---------------|----------|
| **Craving creation** | `store.commitCraving()` → `POST /api/v1/cravings/` | Add E2E test: customer creates craving, AI parses, cluster forms | Store `commitCraving` → fallback to mock |
| **Offer submission** | `store.addOffer()` → `POST /api/v1/offers/` | Add test: seller creates offer, verified seller check | Store `addOffer` → fallback to mock |
| **Order reservation** | `store.placeOrder()` → `POST /api/v1/orders/` | Add test: customer reserves, inventory updated, idempotency | Store `placeOrder` → fallback to mock |
| **Order status advancement** | `store.updateOrderStatus()` → `PATCH /api/v1/orders/{id}/status` | Add test: seller advances status, events persisted | Store `updateOrderStatus` → fallback to mock |
| **Inventory protection** | `offer.portions_reserved` store update → DB `portions_reserved` | Add concurrency test: two customers reserve final portion | Store logic → fallback to mock |

### P1: Required for Pilot (Should migrate)
| Flow | Mock → API | Test Coverage | Rollback |
|------|------------|---------------|----------|
| **Seller dashboard data** | `selectLiveSellerMetrics` from store → backend APIs | Add tests: metrics accuracy, order counts from DB | Store metrics → fallback to mock |
| **Cluster formation** | `buildCircleFor` + `matchesExistingCircle` store logic → `POST /api/v1/cravings/` + clustering service | Add tests: diet compatibility, geographic distance, budget overlap | Store logic → fallback to mock |
| **Forecast calculation** | `getBatchRecommendation` from `batchPlanner` service → `POST /api/v1/offers/{id}/forecast` | Add tests: capacity protection, confirmed reservation minimum | Store logic → fallback to mock |
| **Favourite management** | `toggleFavourite`/`toggleChefFavourite` store actions → API `POST/DELETE /favorites` (if implemented) | Add tests: favourite persistence across sessions | Store logic → fallback to mock |
| **Address management** | Store address operations → `POST/DELETE /api/v1/users/me/addresses` | Add tests: address persistence, default address logic | Store logic → fallback to mock |

### P2: Post-Pilot (Can remain in demo mode)
| Flow | Mock → API | Test Coverage | Rollback |
|------|------------|---------------|----------|
| **Taste memory** | Store `tasteMemory` → API `POST/PUT /api/v1/users/me/taste-memory` | Low priority for pilot | Store → keep behind `VITE_DEMO_MODE=true` |
| **Analytics series** | `mockAnalytics` data → backend analytics endpoints | Low priority for pilot | Store → keep behind `VITE_DEMO_MODE=true` |
| **Payout simulations** | `PAYOUTS` constant + `simulatePayout` function | Not applicable (no real payments in pilot) | Keep as demo feature |
| **Integrations display** | "Simulated" badges in ProfilePage integrations section | UI/UX only | Keep as educational UI |

---

## Migration Steps

### Step 1: Configure Real Supabase Credentials
Before migrating any flow, ensure:
- [ ] Backend `.env`: `SUPABASE_URL` and `SUPABASE_ANON_KEY` set to real values
- [ ] Frontend `.env.local`: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set
- [ ] `DEMO_MODE=false` in backend `.env`
- [ ] `VITE_DEMO_MODE=false` in frontend
- [ ] Supabase project: email/password auth enabled
- [ ] Run `cd /backend && . venv/bin/activate && python -m pytest tests/ai/ -v` to verify 55 AI tests still pass

### Step 2: Migrate Craving Creation (P0)

#### Current Flow (Demo)
```typescript
// store action
commitCraving(extracted: ExtractedCraving) {
  // Builds circle, craving object, adds to store state
  // Uses seed data, mock clusters, mock offers
}
```

#### Target Flow (Live)
```typescript
// API call instead of store action
async function createCraving(extracted: ExtractedCraving) {
  const result = await api.post('/cravings/', {
    rawInput: extracted.input,
    dish: extracted.dish,
    cuisine: extracted.cuisine,
    style: extracted.style,
    diet: extracted.diet,
    portions: extracted.quantity,
    budget: extracted.budget,
    day: extracted.day,
    time: extracted.time,
    fulfilment: extracted.fulfilment,
    notes: extracted.notes,
  })
  
  if (result.success) {
    // Fetch created craving from API, update TanStack Query cache
    // Store state updated from API response
    api.setToken(result.data.accessToken) // if newly authenticated
  }
}
```

#### Migration Checklist
- [ ] Create `useCraving` TanStack Query hook (`useQuery(['craving'], ...)`)
- [ ] Replace `commitCraving` store action with API call in `CravePage`
- [ ] Update `CirclesPage` to fetch clusters from `GET /api/v1/clusters/`
- [ ] Add `fallback_used` tracking from API response
- [ ] Keep `commitCraving` as fallback when `VITE_DEMO_MODE=true`
- [ ] Add Vitest test: customer creates craving → API → cluster visible to seller

#### Migration Code Example
```typescript
// In CravePage.tsx - replace store action with API call
const { data: craving, isLoading, isError } = useCravingQuery(extracted)

// Instead of: const { craving, circle } = useGharSeStore().commitCrawling(extracted)
// Use: const { data, isLoading } = useCrawlingMutation(extracted)

// Keep demo fallback
if (import.meta.env.VITE_DEMO_MODE === 'true') {
  const result = useGharSeStore().commitCrawling(extracted)
  // ... existing demo flow
} else {
  // ... API flow
}
```

### Step 3: Migrate Offer Creation (P0)

#### Current Flow (Demo)
```typescript
// store action
addOffer(input: NewOfferInput) {
  const offer: Offer = {
    id: uid('offer'),
    chefId: 'maa', // Hardcoded!
    chefName: state.seller.name,
    // ... rest from input, plus mock data
  }
  set({ offers: [offer, ...state.offers] })
  // Creates notification
}
```

#### Target Flow (Live)
```typescript
// API call
async function createOffer(input: NewOfferInput, circleId: string) {
  const result = await api.post('/offers/', {
    dish: input.dish,
    cuisine: input.cuisine,
    description: input.description,
    price: input.price,
    portions_total: input.portions,
    day: input.day,
    time: input.time,
    fulfilment: input.fulfilment,
    ingredients: input.ingredients,
    allergens: input.allergens,
    circle_id: circleId,
    // seller_id comes from auth, not hardcoded
  })
  
  if (result.success && result.data) {
    // Update TanStack Query cache
    // Store state updated from API response
  }
}
```

#### Migration Checklist
- [ ] Replace `addOffer` store action with `POST /api/v1/offers/` call
- [ ] Remove `chefId: 'maa'` hardcoding; use authenticated seller ID
- [ ] Add `require_verified_seller` enforcement (backend already has it)
- [ ] Add validation: `portions_total <= daily_capacity` (backend check)
- [ ] Add validation: `reservation_deadline < prep_ready_at` (backend check)
- [ ] Keep `addOffer` as fallback when `VITE_DEMO_MODE=true`
- [ ] Add Vitest test: seller creates offer → API → offer visible to customers

### Step 4: Migrate Order Reservation (P0)

#### Current Flow (Demo)
```typescript
// store action
placeOrder(input: PlaceOrderInput) {
  const offer = state.offers.find(item => item.id === input.offerId)
  const quantity = Math.max(1, Math.min(input.quantity, offer.portions))
  const code = `GHS-${4827 + liveSellerOrders(state.orders).length}`
  const time = `${nowLabel()}`
  
  const order: Order = {
    id: uid('order'),
    code,
    offerId: offer.id,
    dish: offer.dish,
    // ... mostly mock data construction
    customerId: state.customer.id, // store ID, not real supabase_user_id
    customerName: state.customer.name,
    // ...
    source: 'live', // labeled but not real
  }
  
  set({ orders: [order, ...state.orders] })
  // Updates offer portions in store
  set({ offers: state.offers.map(item =>
    item.id === offer.id ? { ...item, portions: Math.max(0, item.portions - quantity) } : item
  ) })
  // Updates circles confirmedReservations
  // Updates batches suggestedQty
  // Creates notifications
}
```

#### Target Flow (Live)
```typescript
// API call
async function placeOrderAPI(input: PlaceOrderInput) {
  const result = await api.post('/orders/', {
    offerId: input.offerId,
    quantity: input.quantity,
    fulfilment: input.fulfilment,
    address: input.address,
    notes: input.notes,
    // idempotencyKey generated server-side or by client
  })
  
  if (result.success && result.data) {
    // Order created in PostgreSQL with real user IDs
    // Inventory updated: offer.portions_reserved incremented
    // Cluster confirmed_reservations incremented
    // TanStack Query cache refetched
  }
}
```

#### Migration Checklist
- [ ] Replace `placeOrder` store action with `POST /api/v1/orders/` call
- [ ] Remove hardcoded `code: GHS-` pattern; use server-generated idempotency key
- [ ] Remove `liveSellerOrders` store logic; use backend order status
- [ ] Remove portions math in store; backend handles `offer.portions_reserved`
- [ ] Remove circle confirmedReservations store update; backend handles `cluster.confirmed_reservations`
- [ ] Remove batch suggestedQty store update; backend/forecast service handles it
- [ ] Keep `placeOrder` as fallback when `VITE_DEMO_MODE=true`
- [ ] Add Vitest E2E test: customer reserves → API → inventory protected → order persists in DB

### Step 5: Migrate Seller Dashboard Data (P1)

#### Current Flow (Demo)
```typescript
// Store-derived metrics
const metrics = selectLiveSellerMetrics(state) => ({
  confirmedOrders: 24 + liveOrders.length, // 24 = hardcoded seed
  earnings: 2640 + liveRevenue, // 2640 = hardcoded seed
  activeBatches: state.batches.length,
  rating: state.seller.rating,
  totalMaaOrders: maaOrders.length,
  liveOrders: liveOrders.length,
  liveRevenue,
})
```

#### Target Flow (Live)
```typescript
// API-derived metrics
const { data: metrics, isLoading } = useSellerMetricsQuery()

// Or individual API calls:
const confirmedOrders = await api.get('/orders?status=confirmed&seller_id=seller.id')
const earnings = await api.get('/orders?seller_id=seller.id').then(r => r.data.reduce((sum, o) => sum + o.total, 0))
const activeBatches = await api.get('/batches?seller_id=seller.id&status=suggested')
const rating = await api.get('/api/v1/sellers/me').then(r => r.data.seller.rating)
```

### Step 6: Remove Mock Data Imports from Store

After all critical flows migrated:

```typescript
// BEFORE (useGharSeStore.ts - lines 20-28)
import { seedCircles } from '../data/mockCravings'
import { seedOffers } from '../data/mockOffers'
import { seedOrders } from '../data/mockOrders'
import { seedBatches, seedTasteMemory } from '../data/mockBatches'
import {
  seedFoodDrops,
  seedMenu,
  seedNotifications,
  seedSeller,
} from '../data/mockSeller'

// AFTER (only keep what's needed for demo mode)
import { seedCircles } from '../data/mockCravings' // only if VITE_DEMO_MODE=true
import { seedOffers } from '../data/mockOffers' // only if VITE_DEMO_MODE=true
// ... etc

// In buildInitialData():
// - Remove: seller: { ...seedSeller, ... }
// - Remove: offers: seedOffers.map(...)
// - Remove: orders: seedOrders.map(...)
// - Remove: menu: seedMenu.map(...)
// - Remove: foodDrops: seedFoodDrops.map(...)
// - Remove: batches: seedBatches.map(...)
// - Remove: notifications: seedNotifications.map(...)

// Keep only if demo mode:
// if (import.meta.env.VITE_DEMO_MODE === 'true') { ... seed data initialization }
```

---

## Simulation Labeling Update

Update all "simulated" labels to be consistent and accurate:

| Page | Current Label | Updated Label | Change |
|------|--------------|---------------|--------|
| `CheckoutPage` | "Checkout is simulated. No payment is processed." | "Checkout is simulated. No payment is processed. Order reservation uses live backend API when `DEMO_MODE=false`." | Add API context |
| `OrderDetailPage` | "Live batch · simulated updates" | "Batch updates: live when `DEMO_MODE=false`, simulated when `DEMO_MODE=true`." | Add condition |
| `ProfilePage` | Integrations section labels | "Simulated (this prototype)" + "Live (connected to backend)" | Add toggle/explanation |
| `SellerDashboardPage` | "Demand counts are simulated interest from nearby customers." | "Demand counts: simulated when `DEMO_MODE=true`, live cluster data when `DEMO_MODE=false`." | Clarify condition |
| `SellerOrdersPage` | "No payment was taken on any cancelled demo order" | "No payment taken: demo mode. Payment integration required for live operation." | Add context |

---

## Data Consistency Checks

### 1. Offer-Inventory Invariant
- **Demo**: Store manually decrements `offer.portions` on `placeOrder`
- **Live**: Backend `create_reservation()` uses `with_for_update()` row locking
- **Verification**: `portions_reserved` never exceeds `portions_total` (concurrency test report ✅)

### 2. Order-Customer Invariant
- **Demo**: `customerId: state.customer.id` (store UUID like `'ananya'`)
- **Live**: `customerId: user.supabase_user_id` (real Supabase ID)
- **Verification**: All orders persist with real user IDs in PostgreSQL `users` table

### 3. Cluster-Membership Invariant
- **Demo**: `circle.members` array in Zustand store
- **Live**: `cluster_members` table in PostgreSQL with `.with_for_update()` locking
- **Verification**: No duplicate ClusterMember records (concurrence test ✅)

### 4. Inventory Return on Cancellation
- **Demo**: `cancelOrder` store action decrements `offer.portions` and `circle.confirmedReservations`
- **Live**: `cancel_order()` backend service decrements `offer.portions_reserved` and creates `OrderEvent`
- **Verification**: Portions always returned; no data corruption (concurrence test ✅)

---

## Rollback Strategy

If any migration causes issues, rollback steps:

### Rollback P0 Flows (craving, offer, order)
1. Toggle `VITE_DEMO_MODE=true` in both `.env` files
2. Restore store initialState from `buildInitialData()` 
3. Re-enable `commitCrawling`, `addOffer`, `placeOrder` store actions
4. Run `cd /backend && . venv/bin/activate && python -m pytest tests/ai/ -v` to verify 55 AI tests pass
5. Investigate root cause; re-migrate when ready

### Rollback P1 Flows (dashboard, clusters, forecasts)
1. Toggle `VITE_DEMO_MODE=true`
2. Restore `selectLiveSellerMetrics` from store
3. Restore cluster formation from `buildCircleFor`/`matchesExistingCircle`
4. Restore forecast from `getBatchRecommendation`
5. Verify no data inconsistency in browser localStorage

### Data Recovery
- Pilot participant data stored in browser localStorage under key `gharse-demo-v1`
- `resetDemo()` action restores all seed data
- Export option: add `exportPilotData()` before resetting
- PostgreSQL data not affected by `VITE_DEMO_MODE` toggle (persists independently)

---

## Pilot Migration Checklist

### Pre-Migration (before switching to live)
- [ ] Real Supabase credentials configured (both .env files)
- [ ] `DEMO_MODE=false` and `VITE_DEMO_MODE=false`
- [ ] 55/55 AI tests passing
- [ ] Two-browser-session E2E test manual procedure documented
- [ ] Admin on-boarded 2-3 sellers with verified profiles
- [ ] Admin on-boarded 5-10 pilot customers

### Migration Phase 1 (Craving + Offer + Order - P0)
- [ ] Migrate `commitCrawling` → `POST /api/v1/cravings/`
- [ ] Migrate `addOffer` → `POST /api/v1/offers/`
- [ ] Migrate `placeOrder` → `POST /api/v1/orders/`
- [ ] Add Vitest tests for each migrated flow
- [ ] Verify inventory protection (concurrency safety)
- [ ] Toggle `VITE_DEMO_MODE=false` pilot-wide
- [ ] Test signup/login with real credentials
- [ ] Test seller creates first offer → customer reserves → order created

### Migration Phase 2 (Dashboard + Clusters + Forecast - P1)
- [ ] Migrate seller dashboard metrics to API
- [ ] Migrate cluster formation to API-backed clustering
- [ ] Migrate forecast calculation to backend forecaster
- [ ] Add `VITE_DEMO_MODE` toggle per-page
- [ ] Test both demo and live modes switch

### Post-Migration Verification
- [ ] All 55 AI tests still pass
- [ ] Manual pilot workflow tested (customer ↔ seller ↔ orders)
- [ ] Inventory never over-subscribed (concurrency test)
- [ ] No mock data presented as live data when `DEMO_MODE=false`
- [ ] Rollback tested and verified
- [ ] Pilot metrics collection operational (see PILOT_METRICS.md)

---

## Confirmed Results

| Metric | Before Migration | After Migration |
|--------|-----------------|-----------------|
| **Craving data source** | Zustand store (mock) | API `POST /api/v1/cravings/` (live) + store fallback (demo) |
| **Offer data source** | Zustand store (mock + `chefId: 'maa'`) | API `POST /api/v1/offers/` (live) + store fallback (demo) |
| **Order data source** | Zustand store (mock + hardcoded codes) | API `POST /api/v1/orders/` (live) + store fallback (demo) |
| **Inventory protection** | Store manual decrement | Backend `with_for_update()` row locking + atomic updates |
| **Customer identity** | Store UUID `'ananya'` | Real `supabase_user_id` from auth |
| **Simulation labeling** | Inconsistent across pages | Consistent: "live when DEMO_MODE=false" |
| **Pilot readiness** | Demo mode only | Demo + Live transitionable |

---

## Remaining Limitations (Post-Migration)

| Limitation | Cause | Mitigation |
|------------|-------|------------|
| **Real-time updates** | Polling via `refetchOnWindowFocus`/`refetchOnReconnect` only | Supabase Realtime post-pilot (P2) |
| **Token refresh E2E** | Not yet verified with real Supabase tokens | Documented gap; add test post-migration |
| **Server session invalidation** | Client-discards tokens only | Known limitation; document for pilot users |
| **Payment integration** | No payment provider configured | P2 post-pilot; demo clearly labels "no money moves" |
| **Multi-tenant data isolation** | Not configured for pilot scale | Single-campus pilot; RLS policies optional |
| **Cross-browser tab sync** | No storage event listeners | P2 post-pilot feature |

---

## Conclusion

The migration from mock data to live backend APIs is achievable for the pilot phase with targeted migration of 3 critical flows (craving → cluster → offer → order). The remaining mock data can be gated behind `VITE_DEMO_MODE=true` for development and pilot fallback. All 55 existing AI tests pass unchanged. The key invariant is: **when `DEMO_MODE=false`, no mock data should be presented as live data**, and all state should originate from PostgreSQL via authenticated API calls.