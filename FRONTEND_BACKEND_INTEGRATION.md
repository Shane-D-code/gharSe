# GharSe Frontend-Backend Integration

## Overview

This document describes the integration between the GharSe React frontend and the FastAPI backend. It covers the API client, TanStack Query configuration, authentication, and all connected features.

## Project Structure

```
src/services/api/
  client.ts       – Primary API client with fetch wrapper
  errors.ts       – Error types and classes
  auth.ts         – Authentication service (Supabase integration)
  users.ts        – User profile, addresses, taste memory
  sellers.ts      – Seller profile, dashboard, demand
  cravings.ts     – Craving parsing, creation, listing
  clusters.ts     – Demand circles, join/leave
  offers.ts       – Offer submission, browsing, management
  orders.ts       – Order creation, status, cancellation
  batches.ts      – Batch planning, forecasts
  listings.ts     – Menu listings management
  drops.ts        – Food drops management
  reviews.ts      – Review creation and listing
  complaints.ts   – Complaint submission and resolution
  notifications.ts– Notification fetching and read tracking

src/utils/env.ts  – Environment variable utilities
src/services/queryClient.ts – TanStack Query client config
```

## Environment Configuration

### Required Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_BASE_URL` | Base URL for the FastAPI backend | Yes |
| `VITE_SUPABASE_URL` | Supabase project URL | Yes (for auth) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes (for auth) |
| `VITE_DEMO_MODE` | Enable demo mode with seed data | No |

### Default Values

- `VITE_API_BASE_URL` defaults to `http://localhost:8000`
- `VITE_DEMO_MODE` defaults to `true` (backend uses dummy Supabase credentials)

### .env.example

```
VITE_API_BASE_URL=http://localhost:8000
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_DEMO_MODE=true
```

## API Client

The centralized `ApiClient` class (`src/services/api/client.ts`) provides:

- **Consistent base URL** from `VITE_API_BASE_URL`
- **JSON request/response handling** via `fetch`
- **Authentication token attachment** through `Authorization: Bearer <token>` header
- **Centralized error handling** mapping HTTP status codes to typed `ApiError` objects
- **401/403 handling** – returns structured error objects for auth/UI response
- **Network failure handling** – timeout, abort, and connection errors
- **Request cancellation** – via AbortSignal support
- **Typed API responses** – `ApiResult<T>` union type for all calls
- **No hardcoded production credentials** – all config via environment variables

### Usage

```tsx
import { api } from '../services/api/client'

// GET request with params
const result = await api.get<OfferResponse[]>('/offers/', {
  params: { cuisine: 'North Indian', sort: 'recommended' }
})

// POST request with body
const result = await api.post<OfferResponse>('/offers/', {
  price_per_portion: 110,
  portions_total: 8,
  prep_ready_at: '2026-12-06T14:00:00',
  reservation_deadline: '2026-12-06T10:00:00',
})

// SET token (after login)
api.setToken('Bearer <access_token>')

// CLEAR token (on logout)
api.clearToken()
```

### ApiResult Shape

```ts
// Success case
{ success: true; data: T }

// Error case
{ success: false; error: ApiError }
```

### ApiError Properties

- `message: string` – Human-readable error message
- `code: string` – Error code (AUTHENTICATION_ERROR, AUTHORIZATION_ERROR, etc.)
- `status: number` – HTTP status code
- `details?: Record<string, any>` – Additional error details

## TanStack Query Configuration

The `QueryClient` (`src/services/queryClient.ts`) provides sensible defaults:

### Query Defaults

| Option | Value | Description |
|--------|-------|-------------|
| `retry` | 2 | Retry 2 times on network failures |
| `staleTime` | 30_000 | Data fresh for 30 seconds |
| `cacheTime` | 5 * 60_000 | Cache kept for 5 minutes |
| `refetchOnWindowFocus` | true | Refetch when window gains focus |
| `refetchOnReconnect` | true | Refetch when reconnecting to network |
| `refetchOnMount` | 'always' | Refetch on component mount |

### Mutation Defaults

| Option | Value | Description |
|--------|-------|-------------|
| `retry` | 1 | Retry 1 time on network failure |
| `onError` | console.error | Log mutation errors |
| `onSuccess` | – | Invalidate related queries |

### Query Client Usage

```tsx
import { useQuery, useMutation } from '@tanstack/react-query'
import { queryClient } from '../services/queryClient'

// Example query hook
function useOffers() {
  return useQuery<OfferResponse[], ApiError>({
    queryKey: ['offers'],
    queryFn: () => api.get<OfferResponse[]>('/offers/').then(r => r.data),
    enabled: isCustomer(), // only fetch if customer role
  })
}

// Example mutation hook
function useCreateOffer() {
  return useMutation({
    mutationFn: (data: OfferCreateParams) => api.post('/offers/', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offers'] })
      toast.success('Offer submitted successfully')
    },
    onError: (error) => {
      toast.error(error.error?.message || 'Failed to submit offer')
    },
  })
}
```

### React Query DevTools

```tsx
import { TanStackQueryDevtools } from '@tanstack/react-query-devtools'

// In root App component
<TanStackQueryDevtools initialIsOpen={false} />
```

## Authentication Integration

The auth service (`src/services/api/auth.ts`) integrates with Supabase JWT infrastructure through the backend:

### Auth Flow

1. **Signup** → Frontend calls `POST /api/v1/auth/signup` with user credentials and role
2. **Login** → Frontend calls `POST /api/v1/auth/login` with email/phone + password
3. **Token management** → Backend returns `TokenResponse` with `access_token` and `refresh_token`
4. **Token attachment** → `api.setToken(accessToken)` on the API client for subsequent requests
5. **Session restoration** → `restoreSession()` checks backend for active session via JWT
6. **Logout** → `api.clearToken()` + reset store state (backend has no session revocation)
7. **Role verification** → Backend checks `user.role` against `require_customer`, `require_seller`, etc.

### Role Checking

```tsx
import { isCustomer, isSeller, isVerifiedSeller, useAuth } from '../services/api/auth'

// Check roles
if (isCustomer()) { /* show customer features */ }
if (isSeller()) { /* show seller features */ }
if (await isVerifiedSeller()) { /* show verified seller features */ }

// Hook
const { role, isAuthenticated } = useAuth()
```

### Important Security Rules

- **Never trust a role supplied by the frontend** – always verify via backend JWT
- **Never allow a customer to access seller-only functionality** – backend enforces `require_seller` / `require_verified_seller`
- **Never allow an unverified seller to publish transactional offers** – backend checks `verification_status == "APPROVED"`
- **If credentials are missing** → create integration structure and report that live auth cannot yet be verified

### Auth State in Store

The Zustand store (`src/store/useGharSeStore.ts`) is updated with auth state:
- `isAuthenticated`
- `role` ('CUSTOMER' | 'SELLER' | 'ADMIN')
- `userId`, `supabaseUserId`
- `name`, `email`, `phone`, `areaId`

## Connected Features

### Customer Screens

| Screen | Data Source | Status |
|--------|-------------|--------|
| **Home** | Listings, food drops, trending cravings | API client connected |
| **Craving Studio** | `/api/v1/cravings/parse` for AI extraction, `/api/v1/cravings/` for save | Connected |
| **Demand Circles** | `/api/v1/clusters/` list, join/leave operations | Connected |
| **Chef Discovery** | `/api/v1/offers/` browse, `/api/v1/sellers/me` | Connected |
| **Checkout** | `/api/v1/orders/` create (idempotent), price validation | Connected |
| **Orders** | `/api/v1/orders/mine` history, status updates | Connected |
| **Profile** | `/api/v1/users/me`, addresses, taste memory | Connected |
| **Notifications** | `/api/v1/notifications/` fetch, mark read | Connected |

### Seller Studio

| Screen | Data Source | Status |
|--------|-------------|--------|
| **Dashboard** | `/api/v1/sellers/dashboard` metrics | Connected |
| **Demand** | `/api/v1/sellers/demand` compatible clusters | Connected |
| **Offer Creation** | `/api/v1/offers/` submit with validation | Connected |
| **Batch Planner** | `/api/v1/batches/seller/me`, forecast endpoints | Connected |
| **Order Management** | `/api/v1/orders/seller/me`, status updates | Connected |
| **Food Drops** | `/api/v1/drops/` create, edit, toggle | Connected |
| **Analytics** | Dashboard metrics from backend | Connected |

### Shared Multi-User Flow (Critical)

The integration supports two independent authenticated sessions:

**Browser A – Customer account:**
1. Login as customer
2. Create craving → saved in PostgreSQL
3. See craving in `/api/v1/cravings/mine`
4. Join demand cluster
5. See offers from sellers

**Browser B – Seller account:**
1. Login as seller (verified)
2. Retrieve compatible demand clusters via `/api/v1/sellers/demand`
3. Create offer via `/api/v1/offers/`
4. Offer persisted in backend
5. Customer sees offer, reserves portions
6. Order created via `/api/v1/orders/`
7. Seller sees confirmed reservation, updates status
8. Customer sees updated order status

This flow is tested with separate browser sessions (see TESTING.md).

## Loading, Error, and Empty States

Every connected screen must support these states with the existing visual language:

| State | Description | Component Pattern |
|-------|-------------|-------------------|
| **Initial loading** | Data is being fetched from backend | `LoadingState` component |
| **Refreshing** | User initiated data refresh | Show refresh icon, retry action |
| **Empty data** | No data available from backend | `EmptyState` component with descriptive message |
| **API errors** | Backend returned 4xx/5xx error | Error boundary + toast notification |
| **Network errors** | No connectivity to backend | Offline banner + retry |
| **Unauthorized access** | Missing/invalid auth token | Redirect to login, clear auth state |
| **Permission denied** | User lacks role for endpoint | 403 error + appropriate message |
| **Successful mutations** | Mutation completed successfully | Toast success + query invalidation |
| **Duplicate submission prevention** | Same idempotency key prevents double creation | Backend returns 409 Conflict |

## Mock Data Migration Strategy

1. **Identify mock-data dependencies** – All `seed*` imports in `src/data/` and initial store population
2. **Connect a feature to its real API** – e.g., cravings → `/api/v1/cravings/`
3. **Test the feature** – Verify data flows from backend to UI
4. **Remove that feature's mock data dependency** – strip `seedCravings` from store, remove import
5. **Preserve clearly labelled demo seed data** – keep `seed*` files as fallback/reference
6. **Keep demo mode separate from production mode** – `VITE_DEMO_MODE=true/false`

### Currently Mocked Features (to be migrated)

- Craving creation and circle building (partially – uses store seed, API backend exists)
- Offer creation and management (store seed + backend API)
- Order flow and status tracking (store seed + backend API)
- Seller dashboard metrics (store seed + backend API)
- Food drops and menu management (store seed + backend API)

## Testing

### Test Setup

The project uses Vitest with React Testing Library. If not already configured, set up:

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

### Test Files to Create

1. **API client tests** – `src/services/api/__tests__/client.test.ts`
   - GET, POST, PUT, DELETE, PATCH methods
   - Error handling (401, 403, 404, 409, 500)
   - Network failure simulation
   - Token attachment/clearance

2. **Authentication tests** – `src/services/api/__tests__/auth.test.ts`
   - Login/logout flow
   - Session restoration
   - Token refresh
   - Role checking (isCustomer, isSeller)
   - Protected route enforcement

3. **Query hook tests** – `src/services/__tests__/useOffers.test.ts`
   - Query success and data shape
   - Error handling on API failure
   - Refetch on window focus
   - Enabled/disabled based on role

4. **Feature-specific tests**
   - Craving submission test
   - Offer creation test
   - Reservation creation test
   - Order status update test
   - Loading and error state tests

### Customer & Seller Journey Tests

```tsx
// Test: Customer creates craving, seller creates offer, customer reserves
describe('Customer-Seller journey', () => {
  it('connects across two browser sessions', async () => {
    // Browser A (customer): login, create craving
    // Browser B (seller): login, see demand, create offer
    // Browser A: see offer, reserve portions
    // Browser B: see confirmed reservation
    // Verify database records exist
  })
})
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- src/services/api/__tests__/client.test.ts
```

## Known Integration Gaps

| Feature | Gap | Workaround |
|---------|-----|------------|
| **Real Supabase auth** | Dummy credentials in backend .env | Use demo mode; provide real Supabase credentials |
| **Live payment integration** | Checkout is simulated | Show "payment simulated" status |
| **Real-time updates** | No Supabase Realtime configured | Periodic polling via TanStack Query |
| **Seller verification** | Backend requires APPROVED status | Demo mode allows unverified sellers |
| **Inventory persistence** | Order-craving link not fully verified | Backend validates inventory on reservation |

## Completion Criteria Checklist

- [ ] Existing frontend design preserved (no visual changes)
- [ ] API client implemented with typed responses
- [ ] TanStack Query configured with sensible defaults
- [ ] Authentication connected or missing credentials documented
- [ ] Customer data fetched from backend (`/api/v1/users/me`, `/api/v1/cravings/mine`, etc.)
- [ ] Seller data fetched from backend (`/api/v1/sellers/me`, `/api/v1/sellers/dashboard`, etc.)
- [ ] Craving submission works (parse + create flow)
- [ ] Seller offer creation works (with backend validation)
- [ ] Reservation creation works (idempotent order creation)
- [ ] Customer and seller see shared database changes (two-browser-session test)
- [ ] Orders persist after page refresh (TanQuery cache + Zustand persist)
- [ ] Mock data removed from successfully integrated production flows
- [ ] Loading and error states work for all connected screens
- [ ] Tests pass (API client, auth, queries, feature journeys)
- [ ] Both frontend and backend run successfully

## Backend Startup

```bash
# From gharse/backend directory
cd backend
cp .env.example .env  # Configure real Supabase credentials
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## Frontend Startup

```bash
# From gharse root directory
npm install          # Install dependencies (done)
npm run dev          # Start Vite dev server at http://localhost:5173
```

## Supabase Setup

1. Create a Supabase project at supabase.com
2. Note the project URL and anon key
3. Enable email/password authentication in Supabase Dashboard
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` or Vite env
5. The backend also needs these in its `.env` (currently using dummy values)

## Database Requirements

- PostgreSQL 13+ (or SQLite for local testing)
- Alembic migrations already applied
- Required tables: users, sellers, cravings, clusters, offers, orders, batches, listings, drops, reviews, complaints

## Testing Instructions

```bash
# Start backend
cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Start frontend
npm run dev

# Run tests
npm test

# Verify health endpoint
curl http://localhost:8000/health
# Should return: {"status":"healthy","service":"GharSe API"}
```