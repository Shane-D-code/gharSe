# GharSe Frontend-Backend Mapping

This document maps every existing frontend feature to its corresponding backend API endpoint, identifying what's connected, what's simulated, and what needs implementation.

## Mapping Conventions
- ✅ = Connected and working
- 🔄 = Partially connected, needs work
- ❌ = Not connected, simulated only
- 📝 = TODO / planned implementation

## Customer Application Mapping

### HOME Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Listings grid | GET /api/v1/listings | 🔄 | Requires auth for seller-specific, public for all |
| Food drops list | GET /api/v1/integrations/swiggy/status (indirect) + manual listing | ❌ | Frontend uses mock data; backend has /food_drops/customer_list |
| Trending cravings | GET /api/v1/cravings/trending | 🔄 | Returns cluster-based trending |
| Recommended chefs | GET /api/v1/clusters + Chef recommender | 🔄 | Depends on clustering being active |

### CRAVING STUDIO Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Natural language parsing | POST /api/v1/cravings/parse | 🔄 | Parser exists but LLM not configured; falls back to deterministic |
| Craving submission (after confirmation) | POST /api/v1/cravings | 🔄 | Fully implemented in backend; creates craving + cluster |
| Editing existing craving | PATCH /api/v1/cravings/{id} | 🔄 | Ownership check exists |
| Dietary/allergy preferences | Craving fields + User profile | 🔄 | In User model, not fully exposed in API |

### DEMAND CIRCLES Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| View demand circles | GET /api/v1/clusters | 🔄 | Lists GATHERING clusters with filters |
| Join cluster | POST /api/v1/clusters/{id}/join | 🔄 | Creates ClusterMember, updates craving status |
| Leave cluster | POST /api/v1/clusters/{id}/leave | 🔄 | Removes member, updates counts |
| View cluster detail | GET /api/v1/clusters/{id} | 🔄 | Anonymized members, joined status |
| Circle offers | GET /api/v1/clusters/{id}/offers | 🔄 | Lists OPEN offers for cluster |

### CHEF DISCOVERY Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| View verified sellers | GET /api/v1/sellers (various) | 🔄 | Requires require_verified_seller |
| Search & filter | GET /api/v1/offers with filters | 🔄 | Dish, cuisine, budget, kind filters |
| View seller profile | GET /api/v1/sellers/me or specific | 🔄 | Returns SellerProfileResponse |

### CHECKOUT Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Create reservation | POST /api/v1/orders | 🔄 | Creates Order with idempotency key |
| Server-calculated fees | Backend calculates platform_fee + delivery_fee | 🔄 | Present in Order model but not always calculated |
| Inventory validation | Offer.portions_reserved check | 🔄 | Backend validates before order creation |
| Payment simulation | Frontend shows simulated payment | ❌ | No real payment gateway integrated |

### ORDERS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Order history | GET /api/v1/orders/mine | 🔄 | Filters by customer_id |
| Order detail | GET /api/v1/orders/{id} | 🔄 | Requires ownership check |
| Track order events | Order events relationship | 🔄 | Via Order.eventos |
| Cancel order | POST /api/v1/orders/{id}/cancel | 🔄 | Implemented but needs status transition rules |
| Reorder | Duplicate order creation | 🔄 | Frontend action, needs backend support |

### PROFILE Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Taste Memory fetch | GET /api/v1/users/me/taste-memory | 🔄 | Returns cuisine_preferences as proxy |
| Taste Memory update | PATCH /api/v1/users/me/taste-memory | 🔄 | Updates User.cuisine_preferences |
| Address management | GET/POST/PATCH/DELETE /api/v1/users/me/addresses | 🔁 | 501 Not Implemented in backend |
| Favourites management | Zustand store (client-side) | ❌ | No backend API |
| Order history from profile | GET /api/v1/orders/mine | 🔄 | Same as Orders screen |

### NOTIFICATIONS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Fetch notifications | GET /api/v1/complaints/mine (partial) + DB queries | 🔄 | No dedicated notifications list endpoint |
| Mark as read | PATCH notification read flag | 🔄 | Notifications model has `read` field |
| Unread count | DB count query | 🔄 | Can be computed |
| Notification preferences | Not implemented | ❌ | No API endpoint |

## Seller Studio Mapping

### DASHBOARD Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Weekly earnings | GET /api/v1/admin/dashboard-metrics (partial) | 🔄 | Admin metrics; seller needs own earnings endpoint |
| Active batches | GET /api/v1/batches/seller/me | 🔄 | Lists Forecast for seller's offers |
| Ratings | Seller model rating_average field | 🔄 | Updated via reviews |
| Incoming demand | GET /api/v1/sellers/demand | 🔄 | Ranked clusters for seller |
| Order queue | GET /api/v1/orders with seller filter | 🔄 | Needs dedicated endpoint |

### CRAVINGS Screen (Seller)
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Compatible demand clusters | GET /api/v1/sellers/demand | 🔄 | find_matching_clusters_for_seller service |
| Display demand info | Cluster detail view | 🔄 | Shows customer_count, total_portions |
| Draft offers | POST /api/v1/offers | 🔄 | Submit offer for cluster |

### OFFERS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Create offer | POST /api/v1/offers | 🔄 | Validates cluster status, capacity, deadline |
| Update offer | PATCH /api/v1/offers/{id} | 🔄 | Owner-only, state transition validation |
| Withdraw offer | DELETE /api/v1/offers/{id} | 🔄 | Checks for active reservations first |
| Offer status transitions | PATCH /api/v1/offers/{id}/status | 🔄 | Validated transitions only |

### BATCH PLANNER Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| AI recommendations | GET /api/v1/batches/offers/{offer_id}/forecast | 🔄 | Rule-based forecast from backend |
| Suggested quantity | Forecast.suggested_quantity field | 🔄 | Present but could be improved |
| Accept/override quantity | POST /api/v1/batches/{batch_id}/confirm | 🔄 | Confirms accepted_quantity |
| Shopping list CSV | Not implemented | ❌ | Frontend has UI but no backend |
| Preparation checklist | Not implemented | ❌ | Frontend has UI placeholder |

### ORDER MANAGEMENT Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Real orders fetch | GET /api/v1/orders with seller filter | 🔄 | Needs dedicated seller endpoint |
| Update order states | PATCH /api/v1/orders/{id}/status | ⚠️ | Order model has status transitions but no dedicated API |
| Record order events | OrderEvent model + service | 🔄 | Created on status change |
| Order cancellation | POST /api/v1/orders/{id}/cancel | 🔄 | Exists but needs more rules |

### MENU Management
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Create listing | POST /api/v1/listings | 🔄 | Verified seller only |
| Edit listing | PATCH /api/v1/listings/{id} | 🔄 | Verified seller only |
| Delete listing | DELETE /api/v1/listings/{id} | 🔄 | Verified seller only |
| Manage inventory | Listing.daily_quantity field | 🔄 | Present but not enforced |
| Recurring schedules | Listing.recurring field | 🔄 | Present as string |
| Food photography | photo_url field | 🔄 | URL stored, no image upload API |

### FOOD DROPS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Create drop | POST /api/v1/food_drops | 🔄 | Verified seller only |
| Publish drop | PATCH status/active | 🔄 | Toggle active/status |
| Pause drop | Toggle active=false | 🔄 | Sets active:CANCELLED |
| Reservation deadline | FoodDrop.reservation_deadline | 🔄 | Present |
| Capacity | batch_quantity field | 🔄 | Present |
| Close/cancel drop | Sets status=CANCELLED | 🔄 | Present |

### MENU Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Create/edit listings | POST/PATCH /api/v1/listings | 🔄 | See above |
| Manage inventory | daily_quantity field | 🔄 | Present |
| Recurring schedules | recurring field | 🔄 | Present |
| Analytics | No dedicated endpoint | ❌ | Frontend uses mock analytics |

### ANALYTICS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Historical metrics | GET /api/v1/admin/dashboard-metrics | 🔁 | Admin-only, partial |
| Selected date range | Query param on admin endpoints | 🔁 | Not fully supported |
| Conversion charts | No dedicated endpoints | ❌ | Frontend uses mockAnalytics |

### PAYOUTS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Payment records | No real payment API | ❌ | Frontend uses simulated PAYOUTS constant |
| Settlement records | No payout service | ❌ | No backend implementation |
| Label clearly | Frontend labels as "simulated" | ✅ | Done per rules |

### SETTINGS Screen
| Frontend Element | Backend API | Status | Notes |
|-----------------|------------|--------|-------|
| Seller settings fetch | Not implemented | ❌ | No API endpoint |
| Capacity management | Seller.daily_capacity field | 🔄 | Present in model |
| Service radius | Seller.service_radius_km field | 🔄 | Present in model |
| Notification preferences | Not implemented | ❌ | No API endpoint |

## Shared Components Mapping

| Frontend Component | Backend API/Service | Status |
|-------------------|---------------------|--------|
| ChefOfferCard | GET /api/v1/offers + GET /api/v1/clusters/{id}/offers | 🔄 |
| DemandCircleCard | GET /api/v1/clusters + ownership check | 🔄 |
| ChefCard | GET /api/v1/sellers/ profile data | 🔄 |
| FoodDropCard | GET /api/v1/food_drops/customer_list | 🔄 |
| OrderTimeline | Order.statusHistory + OrderEvent model | 🔄 |
| MetricCard | Frontend computes from local state | ⚠️ |
| SectionHeader | Pure UI component | ✅ |
| Badge | Pure UI component | ✅ |
| Logo | Pure UI component | ✅ |
| Avatar | Pure UI component | ✅ |
| Button | Pure UI component | ✅ |
| Modal | Pure UI component | ✅ |
| LoadingState | Frontend UI concern | ✅ |
| EmptyState | Frontend UI concern | ✅ |
| Toaster | Zustand + useToastStore | ✅ |

## Data Flow Summary

### Craving → Cluster → Offer → Reserve → Order Flow
1. **Customer**: POST /api/v1/cravings/parse → LLM/deterministic parser
2. **Customer**: POST /api/v1/cravings (confirm) → Creates Craving + Cluster (via craving_service)
3. **System**: AI clustering service finds matching clusters or creates new one
4. **Seller**: GET /api/v1/sellers/demand → Sees ranked clusters
5. **Seller**: POST /api/v1/offers → Creates Offer linked to cluster/craving
6. **Customer**: GET /api/v1/clusters/{id}/offers → Sees offers for cluster
7. **Customer**: POST /api/v1/orders → Creates Order (reservation) with idempotency key
8. **Seller**: PATCH order status → Advances through RESERVED→CONFIRMED→PREPARING→READY→FULFILLED
9. **Customer**: GET /api/v1/orders/mine → Sees order status updates
10. **Customer (after FULFILLED)**: POST /api/v1/reviews → Creates review, updates seller rating

### Seller Onboarding Flow
1. Seller registration → POST /api/v1/auth/signup with role=SELLER
2. Kitchen profile → PATCH /api/v1/users/me + create Seller row
3. FSSAI document upload → POST seller documents (not implemented)
4. Verification → Admin approves: PUT verification_status = APPROVED
5. First listings → POST /api/v1/listings
6. First food drop → POST /api/v1/food_drops

## Gaps Summary

### Frontend → Backend Gaps (Need Implementation)
1. **No TanStack Query integration**: All data currently from Zustand localStorage
2. **Address management**: 501 Not Implemented in backend
3. **Notification delivery**: No dedicated endpoint to fetch notifications
4. **Payment integration**: All simulated, no real gateway
5. **Swiggy MCP**: Not connected, labelled as simulated
6. **Delivery tracking**: Simulated only
7. **Seller settings**: No API endpoints
8. **Payout records**: No backend service
9. **Analytics data**: Mock data only, no real metrics API
10. **Complaint admin endpoints**: Some exist, need refinement

### Backend → Database Gaps
1. **No real PostgreSQL connection**: Tests use in-memory/ephemeral DB
2. **No Supabase integration**: Auth calls would go to real Supabase
3. **No LLM provider**: Parser fallback only
4. **No embedding model**: sentence-transformers not initialized at runtime
5. **No vector search**: pgvector not actually used with real data

### Features to Preserve (Existing Frontend)
- All React components (DO NOT replace)
- Zustand store (keep for UI state, migrate business state to backend)
- Tailwind CSS design system
- Framer Motion animations
- Recharts analytics (replace data source, keep chart components)
- Lucide icons
- Router layout (CustomerLayout, SellerLayout)
- Form components (Form, Modal, LoadingState, EmptyState)
- Toaster notifications system

### Features to Add (Backend → Frontend)
- TanStack Query for server state
- API client services (see API Client Architecture)
- Authentication flows (Supabase JWT)
- Real database CRUD operations
- AI parsing with LLM fallback
- Semantic matching and clustering
- Chef recommendations
- Batch forecasting
- Order lifecycle management
- Review and complaint workflows