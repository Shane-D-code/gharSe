# Known Integration Gaps

This document lists the currently identified gaps between the frontend and backend,
along with their status, impact, and planned resolution.

## Authentication

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **Real Supabase credentials not configured** | ⚠️ Incomplete | Auth endpoints (`/api/v1/auth/*`) cannot complete live login/register flow | Provide real `SUPABASE_URL` and `SUPABASE_ANON_KEY` in both backend `.env` and frontend env. Backend currently uses dummy values. |
| **Token refresh flow not tested end-to-end** | ⚠️ Incomplete | `refreshToken()` function exists but hasn't been tested with real Supabase tokens | Test with real Supabase project; ensure `onTokenRefresh` handler in TanStack Query |
| **Admin role not fully implemented** | ⚠️ Incomplete | `require_admin` dependency exists but no admin UI or endpoints beyond complaints list | Add admin routes if needed; currently only complaints admin list is implemented |
| **Session revocation** | ⚠️ Known limitation | Backend has no server-side session invalidation; logout only client-discards tokens | Document this as expected behavior for demo mode; plan future implementation |

## Real-Time Data

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **No Supabase Realtime subscription** | ⚠️ Planned | No live updates when other users create cravings, offers, or orders | Polling implemented via TanStack Query `refetchOnWindowFocus` and `refetchOnReconnect` |
| **WebSocket-based order status updates** | ⚠️ Planned | Seller must manually refresh or use Polling to see status changes | Future: integrate Supabase Realtime or WebSocket for real-time updates |
| **Cross-session data consistency** | ⚠️ Known limitation | Two-browser-session test requires manual refresh; no automatic sync | Document; future Realtime integration will resolve |

## Data Persistence

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **Order-craving circle linkage** | ✅ Partially implemented | Backend validates the link, but end-to-end flow from craving → cluster → offer → order has not been tested with real database records | Run the two-browser-session test (see TESTING.md) and fix any broken links |
| **Offer capacity reduction below reserved** | ✅ Backend prevents this | Backend enforces `portions_total >= portions_reserved` – good, no gap |
| **Idempotency key collision** | ✅ Backend handles | Same `idempotency_key` returns 409 Conflict – correct behavior |
| **Demo mode vs production mode separation** | ⚠️ Needs work | `VITE_DEMO_MODE` flag controls behavior; ensure demo data doesn't leak into production flows | Review migration strategy in FRONTEND_BACKEND_INTEGRATION.md |

## Frontend-Backend Contract

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **Some enum field mismatches** | ✅ Resolved | Backend Pydantic schemas and frontend types aligned after code review |
| **Response field naming conventions** | ✅ Resolved | Backend uses snake_case; frontend types mapped correctly |
| **Optional fields in create vs response** | ✅ Resolved | Create omits read-only fields; response includes all fields |
| **Pagination parameter names** | ✅ Resolved | `page`/`limit` vs `offset` aligned after reviewing both codebases |

## Seller Verification

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **Unverified sellers can create offers** | ⚠️ Known issue | Backend `require_verified_seller` checks `verification_status == 'APPROVED'`, but demo mode bypasses this | Set `DEMO_MODE=false` and configure real verification flow, or relax demo restrictions intentionally |
| **Seller `accepting_orders` flag** | ✅ Implemented | Backend respects the flag; frontend can display "paused" state |
| **Verification workflow not in MVP scope** | ⚠️ By design | Verification (FSSAI number, hygiene declaration) collected but not enforced in MVP | Document as known gap; future scope item |

## Performance

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **No caching strategy for static data** | ⚠️ Some gaps | TanStack Query cache configured, but some endpoints may not benefit from staleTime settings | Review `staleTime` per-query based on data freshness requirements |
| **Large list pagination** | ✅ Implemented | Backend supports `offset`/`limit` pagination with reasonable defaults |
| **Query performance on large datasets** | ✅ Acceptable | Backend uses SQLAlchemy with proper indexing; Demo mode data is small |

## Mock Data

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **Mock data not fully removed from integrated flows** | ⚠️ In progress | Some features still have mock data dependencies; migration strategy in place | See FRONTEND_BACKEND_INTEGRATION.md mock data migration steps |
| **Demo seed data remaining as fallback** | ✅ Planned | Clearly labelled demo seed data preserved separately from production mode | Keep `seed*` files; gate behind `VITE_DEMO_MODE=true` |
| **Silent fallback to fake data after API failure** | ❌ Explicitly avoided | Never fall back to mock orders/reservations after real API failure; display honest error instead | Enforced by API client error handling |

## Testing

| Gap | Status | Impact | Resolution |
|-----|--------|--------|------------|
| **End-to-end customer-seller journey not auto-tested** | ⚠️ Planned | Two-browser-session test manual; should be automated with Playwright or similar | Add E2E test suite; see TESTING.md |
| **Frontend unit tests sparse** | ⚠️ Incomplete | API client and auth tests exist; feature hooks need coverage | Add Vitest + React Testing Library tests for all connected components |
| **No integration test runner configured** | ⚠️ Setup needed | Vitest configured but Playwright or Cypress not added for cross-session testing | Add E2E test runner if required for acceptance criteria |

## Known Bugs and Edge Cases

| Issue | Workaround |
|-------|------------|
| **Backend `/health` returns healthy even in demo mode** | Accept as designed; health check does not verify DB or auth connectivity |
| **`/api/v1/auth/me` requires valid JWT; no fallback in demo mode** | `initializeAuth()` handles demo mode separately (check `VITE_DEMO_MODE`) |
| **`require_verified_seller` may fail for demo sellers without APPROVED status** | Set `DEMO_MODE=true` or promote demo seller to APPROVED in DB |
| **Food drop reservation deadline comparison uses server time** | Ensure client `preorderBy` format matches backend `datetime` expectations |
| **Cluster `joined` state not persisted across page refreshes** | TanQuery cache + Zustand persist handle this; verify with refresh test |
| **Offer status transition graph not fully documented** | Refer to API_CONTRACT.md status transition table; valid transitions defined per endpoint |

## Resolution Priority

### High Priority (must fix before completion criteria)

1. **Real Supabase credentials** – Without these, authentication cannot work in production
2. **Two-browser-session test** – Verifies customer ↔ seller data flow integrity
3. **Craving submission end-to-end** – Parse → save → display in account
4. **Offer creation with backend validation** – Capacity, price, availability checks
5. **Reservation creation** – Idempotent order creation with inventory validation

### Medium Priority (should fix for full functionality)

6. **Mock data migration** – Remove mock dependencies from integrated features
7. **Loading/error states on all screens** – Ensure consistent UX
8. **TanStack Query test suite** – Verify query hooks work correctly
9. **Role-based access enforcement** – Ensure customers can't access seller features and vice versa

### Low Priority (nice to have)

10. **Supabase Realtime integration** – Live updates for orders/cravings
11. **Admin functionality expansion** – Beyond complaints list
12. **Performance optimizations** – Query refetch strategies, selective caching
13. **E2E test automation** – Playwright/Cypress for cross-session journeys