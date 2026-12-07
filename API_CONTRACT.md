# GharSe API Contract

## Base URL
- **Development**: `http://localhost:8000`
- **Production**: To be configured via `VITE_API_BASE_URL` environment variable
- **Prefix**: All endpoints are under `/api/v1`

## Authentication
- **Scheme**: Bearer JWT tokens issued by Supabase Auth
- **Header**: `Authorization: Bearer <access_token>`
- **Token source**: Supabase `/auth/v1/token` endpoint (password grant or refresh token grant)
- **Role verification**: Backend checks `user.role` against `require_customer`, `require_seller`, `require_verified_seller`, `require_admin` dependencies
- **Never trust frontend-supplied roles**: Always verify via JWT

### Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/signup` | Register new user with role (CUSTOMER/SELLER) |
| `POST` | `/api/v1/auth/login` | Login with email/phone + password |
| `POST` | `/api/v1/auth/refresh` | Refresh access token using refresh token |
| `POST` | `/api/v1/auth/logout` | Client-discards tokens (no server-side revocation) |

**Signup Request**:
```json
{
  "email": "user@example.com",
  "phone": "+91 98450 12345",
  "password": "string",
  "name": "User Name",
  "role": "CUSTOMER" // or "SELLER"
}
```

**Login Request**:
```json
{
  "email": "user@example.com",
  "password": "string"
}
```

**Token Response**:
```json
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": {
    "id": "uuid",
    "supabase_user_id": "uuid",
    "name": "string",
    "email": "string",
    "phone": "string",
    "role": "CUSTOMER", // "SELLER" or "ADMIN"
    "area_id": "uuid",
    "dietary_preferences": [],
    "cuisine_preferences": [],
    "is_active": true,
    "created_at": "ISO datetime"
  }
}
```

## API Endpoints

### `GET /health`
- **Description**: Health check endpoint
- **Response**: `{"status": "healthy", "service": "GharSe API"}`

---

### Auth Group: `/api/v1/auth`

All endpoints require no authentication (public).

---

### Users Group: `/api/v1/users`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/users/me` | User | Get current user profile |
| `PATCH` | `/api/v1/users/me` | User | Update profile (name, phone, email, area_id, dietary/cuisine preferences) |
| `GET` | `/api/v1/users/me/addresses` | Customer | List user addresses |
| `POST` | `/api/v1/users/me/addresses` | Customer | Add new address |
| `PATCH` | `/api/v1/users/me/addresses/{address_id}` | Customer | Update address |
| `DELETE` | `/api/v1/users/me/addresses/{address_id}` | Customer | Delete address |
| `GET` | `/api/v1/users/me/taste-memory` | Customer | Get taste memory preferences |
| `PATCH` | `/api/v1/users/me/taste-memory` | Customer | Update taste memory |
| `GET` | `/api/v1/users/areas` | None | List available areas |

**User Response**:
```json
{
  "id": "uuid",
  "supabase_user_id": "uuid",
  "name": "string",
  "email": "string",
  "phone": "string",
  "role": "CUSTOMER",
  "area_id": "uuid",
  "dietary_preferences": [],
  "cuisine_preferences": [],
  "is_active": true,
  "created_at": "ISO datetime"
}
```

---

### Sellers Group: `/api/v1/sellers`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/sellers/register` | Verified seller | Register seller profile (requires CUSTOMER→SELLER transition) |
| `GET` | `/api/v1/sellers/me` | Verified seller | Get current seller profile |
| `PATCH` | `/api/v1/sellers/me` | Verified seller | Update seller profile |
| `GET` | `/api/v1/sellers/me/public` | Verified seller | Get public seller profile |
| `GET` | `/api/v1/sellers/{seller_id}/public` | None | Get public seller profile by ID |
| `GET` | `/api/v1/sellers/dashboard` | Verified seller | Get dashboard metrics |
| `GET` | `/api/v1/sellers/demand` | Verified seller | Get compatible demand clusters |

**Seller Registration Request**:
```json
{
  "kitchen_name": "String",
  "contact": "string",
  "area_id": "uuid",
  "cuisines": ["string"],
  "daily_capacity": 24,
  "service_radius_km": 3.0,
  "fssai_number": "optional",
  "hygiene_declaration": false
}
```

**Seller Dashboard Response**:
```json
{
  "incoming_demand_count": 5,
  "active_offers_count": 3,
  "confirmed_batches_count": 2,
  "todays_orders_count": 4,
  "todays_earnings": 520,
  "average_rating": 4.8,
  "upcoming_preparations": 0,
  "recent_activity": []
}
```

**Seller Demand Item**:
```json
{
  "cluster_id": "uuid",
  "dish": "string",
  "cuisine": "string",
  "area": "string",
  "day": "string",
  "time": "string",
  "estimated_requests": 12,
  "target_portions": 18,
  "confirmed_reservations": 3,
  "distance_km": 1.0,
  "recommendation_score": 0.8,
  "recommendation_reason": "Nearby demand matching your cuisine"
}
```

---

### Cravings Group: `/api/v1/cravings`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/cravings/parse` | User | Parse natural language craving text (no DB save) |
| `POST` | `/api/v1/cravings/` | Customer | Create craving after AI parsing |
| `GET` | `/api/v1/cravings/mine` | Customer | List user's cravings |
| `GET` | `/api/v1/cravings/trending` | None | Get trending cravings (anonymized) |
| `GET` | `/api/v1/cravings/{craving_id}` | Customer | Get specific craving |
| `PATCH` | `/api/v1/cravings/{craving_id}` | Customer | Update craving |
| `DELETE` | `/api/v1/cravings/{craving_id}` | Customer | Cancel craving |

**Craving Parse Request**:
```json
{
  "raw_text": "I crave some spicy rajma chawal tomorrow for lunch",
  "timezone": "Asia/Kolkata"
}
```

**Craving Parse Response**:
```json
{
  "dish": "Rajma Chawal",
  "cuisine": "North Indian",
  "style": "Homestyle",
  "budget_min": 100,
  "budget_max": 200,
  "portions": 2,
  "requested_date": "2026-12-05",
  "time_from": "12:00",
  "time_to": "14:00",
  "fulfilment": "delivery",
  "notes": null,
  "confidence": 0.92,
  "fallback_used": false
}
```

**Craving Response**:
```json
{
  "id": "uuid",
  "customer_id": "uuid",
  "raw_text": "string",
  "dish": "string",
  "cuisine": "string",
  "style": "string",
  "diet": "string",
  "budget_min": 150,
  "budget_max": 300,
  "portions": 2,
  "requested_date": "2026-12-05",
  "time_from": "12:00",
  "time_to": "14:00",
  "fulfilment": "delivery",
  "notes": "string",
  "parse_confidence": 0.92,
  "status": "open",
  "created_at": "ISO datetime",
  "updated_at": "ISO datetime"
}
```

---

### Clusters (Demand Circles) Group: `/api/v1/clusters`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/clusters/` | Customer | List demand clusters with filters |
| `POST` | `/api/v1/clusters/{cluster_id}/join` | Customer | Join a demand cluster |
| `POST` | `/api/v1/clusters/{cluster_id}/leave` | Customer | Leave a demand cluster |
| `GET` | `/api/v1/clusters/{cluster_id}` | Customer | Get cluster detail |
| `GET` | `/api/v1/clusters/{cluster_id}/offers` | Customer | Get offers for cluster |
| `GET` | `/api/v1/clusters/seller/demand` | Verified seller | Get ranked demand clusters for seller |

**Cluster List Filters**:
- `area_id`: UUID (optional)
- `dish_id`: UUID (optional)
- `cuisine`: string (optional)
- `date_from`: datetime (optional)
- `time_window`: string (optional)
- `budget_min`: integer (optional)
- `budget_max`: integer (optional)
- `radius_km`: float (optional)

**Cluster Response**:
```json
{
  "id": "uuid",
  "dish": "Rajma Chawal",
  "cuisine": "North Indian",
  "area": "Indiranagar",
  "window_from": "2026-12-06T12:00:00",
  "window_to": "2026-12-06T14:00:00",
  "budget_p25": 100,
  "budget_p75": 200,
  "customer_count": 12,
  "total_portions": 18,
  "status": "gathering",
  "joined": true/false,
  "members": [
    { "name": "Neighbour 1", " tone": "coral" }
  ]
}
```

---

### Offers Group: `/api/v1/offers`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/offers/` | Verified seller | Submit a new offer |
| `GET` | `/api/v1/offers/` | Customer | List offers with filters |
| `GET` | `/api/v1/offers/{offer_id}` | User | Get offer detail |
| `PATCH` | `/api/v1/offers/{offer_id}` | Verified seller | Update offer |
| `DELETE` | `/api/v1/offers/{offer_id}` | Verified seller | Withdraw offer |
| `PATCH` | `/api/v1/offers/{offer_id}/capacity` | Verified seller | Update offer capacity |
| `PATCH` | `/api/v1/offers/{offer_id}/status` | Verified seller | Update offer status |

**Offer Create Request**:
```json
{
  "cluster_id": "uuid",
  "craving_id": "uuid",
  "price_per_portion": 110,
  "portions_total": 8,
  "prep_ready_at": "2026-12-06T14:00:00",
  "pickup_point": "optional string",
  "delivery_eligible": true,
  "ingredients": ["Kidney beans", "Basmati rice"],
  "allergens": [],
  "minimum_batch": 1,
  "reservation_deadline": "2026-12-06T10:00:00",
  "seller_note": "optional string"
}
```

**Offer Customer View**:
```json
{
  "id": "uuid",
  "chef_id": "uuid",
  "chef_name": "Maa's Rasoi",
  "dish": "Homestyle Rajma Chawal",
  "cuisine": "North Indian",
  "description": "description text",
  "price": 110,
  "portions": 8,
  "day": "Tomorrow",
  "time": "12:00 - 2:00 PM",
  "fulfilment": ["delivery", "pickup"],
  "image": "/placeholder.jpg",
  "ingredients": [],
  "allergens": [],
  "rating": 4.8,
  "review_count": 126,
  "verified": true,
  "distance_km": 0.8,
  "tags": ["Slow-cooked"],
  "kind": "daily",
  "circle_id": "uuid",
  "created_at": "ISO datetime"
}
```

**Offer Status Transitions**:
- `SUBMITTED` → `OPEN`, `WITHDRAWN`
- `OPEN` → `ACCEPTED`, `BATCH_CONFIRMED`, `WITHDRAWN`, `EXPIRED`
- `ACCEPTED` → `BATCH_CONFIRMED`, `CANCELLED`
- `BATCH_CONFIRMED` → `FULFILLED`, `CANCELLED`

---

### Orders Group: `/api/v1/orders`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/orders/` | Customer | Create reservation (idempotent) |
| `GET` | `/api/v1/orders/mine` | Customer | List user's orders |
| `GET` | `/api/v1/orders/{order_id}` | Customer | Get order detail |
| `POST` | `/api/v1/orders/{order_id}/cancel` | Customer | Cancel order |
| `POST` | `/api/v1/orders/{order_id}/checkout` | Customer | Simulate checkout |
| `GET` | `/api/v1/orders/seller/me` | Verified seller | List seller's orders |

**Order Create Request**:
```json
{
  "offerId": "uuid",
  "quantity": 2,
  "fulfilment": "delivery",
  "address": "12, 4th Cross, Indiranagar, Bengaluru 560038",
  "notes": "Less chilli please",
  "idempotency_key": "uuid"
}
```

**Order Response**:
```json
{
  "id": "uuid",
  "code": "GHS-1234",
  "offerId": "uuid",
  "dish": "Homestyle Rajma Chawal",
  "image": "/placeholder.jpg",
  "chefId": "uuid",
  "chefName": "Maa's Rasoi",
  "customerId": "uuid",
  "customerName": "Ananya S.",
  "quantity": 2,
  "unitPrice": 110,
  "total": 220,
  "status": "confirmed",
  "fulfilment": "delivery",
  "address": "12, 4th Cross, Indiranagar, Bengaluru 560038",
  "notes": "Less chilli please",
  "day": "Tomorrow",
  "time": "12:00 - 2:00 PM",
  "createdAt": "ISO datetime",
  "updatedAt": "ISO datetime",
  "statusHistory": [
    { "status": "confirmed", "at": "ISO datetime" }
  ],
  "circleId": "uuid",
  "source": "live",
  "partner": "GharSe rider (simulated)"
}
```

**Status Update Request** (seller):
```json
{
  "status": "preparing"
}
```

---

### Batches Group: `/api/v1/batches`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/batches/seller/me` | Verified seller | List seller's batch plans |
| `GET` | `/api/v1/offers/{offer_id}/forecast` | Verified seller | Get forecast for offer |
| `POST` | `/api/v1/offers/{offer_id}/forecast/recalculate` | Verified seller | Recalculate forecast |
| `POST` | `/api/v1/batches/{batch_id}/confirm` | Verified seller | Confirm batch quantity |

**Batch Plan Response**:
```json
{
  "id": "uuid",
  "dish": "Rajma Chawal",
  "image": "/placeholder.jpg",
  "day": "Tomorrow",
  "time": "Lunch",
  "confirmedPortions": 12,
  "suggestedQty": 13,
  "finalQty": 13,
  "status": "confirmed",
  "ingredients": [],
  "createdAt": "ISO datetime"
}
```

**Batch Confirm Request**:
```json
{
  "quantity": 15
}
```

---

### Listings Group: `/api/v1/listings`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/listings/` | Verified seller | Create menu listing |
| `GET` | `/api/v1/listings/` | Verified seller | List seller's menu items |
| `GET` | `/api/v1/listings/{listing_id}` | Verified seller | Get listing detail |
| `PATCH` | `/api/v1/listings/{listing_id}` | Verified seller | Update listing |
| `DELETE` | `/api/v1/listings/{listing_id}` | Verified seller | Delete listing |

**Listing Create Request**:
```json
{
  "dish_id": "uuid",
  "name": "Homestyle Rajma Chawal",
  "description": "Three-hour rajma with jeera rice",
  "price": 110,
  "photo_url": "optional string",
  "ingredients": ["Kidney beans", "Basmati rice"],
  "allergens": [],
  "daily_quantity": 20,
  "recurring": "Every day"
}
```

---

### Food Drops Group: `/api/v1/drops`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/drops/` | Verified seller | Create food drop |
| `GET` | `/api/v1/drops/` | Verified seller | List seller's food drops |
| `GET` | `/api/v1/drops/customer/list` | None | List active food drops for customers |
| `GET` | `/api/v1/drops/{drop_id}` | Verified seller | Get food drop detail |
| `PATCH` | `/api/v1/drops/{drop_id}` | Verified seller | Update food drop |
| `POST` | `/api/v1/drops/{drop_id}/toggle` | Verified seller | Toggle active status |

**Food Drop Create Request**:
```json
{
  "listing_id": "uuid",
  "dish": "Rajma Chawal Lunch Batch",
  "cuisine": "North Indian",
  "description": "One big handi cooked tomorrow morning",
  "price": 110,
  "batch_quantity": 18,
  "reservation_deadline": "2026-12-06T22:00:00",
  "fulfilment_window_from": "2026-12-06T12:00:00",
  "fulfilment_window_to": "2026-12-06T14:00:00",
  "minimum_batch": 1,
  "delivery_eligible": true,
  "pickup_point": "optional string",
  "ingredients": [],
  "allergens": []
}
```

**Food Drop Customer View**:
```json
{
  "id": "uuid",
  "dish": "Rajma Chawal Lunch Batch",
  "image": "/placeholder.jpg",
  "price": 110,
  "total_portions": 18,
  "claimed": 12,
  "preorder_by": "Tonight, 10:00 PM",
  "prep_window": "Tomorrow, 12:00 - 2:00 PM",
  "fulfilment": ["delivery", "pickup"],
  "chef_id": "uuid",
  "active": true,
  "description": "description text",
  "cuisine": "North Indian",
  "created_at": "ISO datetime"
}
```

---

### Reviews Group: `/api/v1/reviews`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/reviews/` | Customer | Create review for fulfilled order |
| `GET` | `/api/v1/reviews/seller/{seller_id}` | None | Get seller reviews |

**Review Create Request**:
```json
{
  "order_id": "uuid",
  "rating": 5,
  "tags": ["Slow-cooked", "Ghee"],
  "review_text": "Amazing flavour!"
}
```

---

### Complaints Group: `/api/v1/complaints`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/v1/complaints/` | Customer | Create complaint for order |
| `GET` | `/api/v1/complaints/mine` | Customer | List user's complaints |
| `GET` | `/api/v1/complaints/admin/list` | Admin | List all complaints (admin only) |
| `PATCH` | `/api/v1/complaints/{complaint_id}` | Admin | Update complaint status |

**Complaint Create Request**:
```json
{
  "order_id": "uuid",
  "complaint_type": "FOOD_QUALITY", // or other type
  "severity": "MEDIUM", // or "CRITICAL"
  "description": "optional string"
}
```

---

### Integrations Group: `/api/v1/integrations`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/v1/integrations/` | None | List integration adapters |
| `GET` | `/api/v1/integrations/swiggy/status` | None | Get Swiggy MCP status |

---

## Error Response Format

All error responses follow this structure:
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Error message describing the problem",
    "details": {}
  }
}
```

### HTTP Status Code Mapping

| Code | Meaning | When Used |
|------|---------|-----------|
| 400 | Bad Request | Validation error, business rule violation |
| 401 | Unauthenticated | Missing/invalid auth token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource, idempotency key clash |
| 422 | Validation Error | Pydantic validation failure |
| 500 | Internal Server Error | Unexpected error |
| 502 | Bad Gateway | External service failure |

### Error Code Dictionary

| Code | Description |
|------|-------------|
| `AUTHENTICATION_ERROR` | Missing or invalid auth token |
| `AUTHORIZATION_ERROR` | Insufficient permissions |
| `VALIDATION_ERROR` | Request validation failed |
| `NOT_FOUND` | Resource not found |
| `CONFLICT` | Duplicate resource or business rule conflict |
| `INTERNAL_ERROR` | Unexpected server error |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `BUSINESS_RULE_VIOLATION` | Business rule violated (e.g., cannot reduce capacity below reserved) |

---

## Request Validation

All requests use JSON content type (`Content-Type: application/json`). Pydantic schemas validate all request bodies. Validation errors return 422 with detailed error information.

## Response Format

Successful responses (200/201) use the schema defined per endpoint. Lists are wrapped in pagination metadata where applicable:

```json
{
  "items": [...],
  "total": 42,
  "page": 1,
  "limit": 20,
  "pages": 3
}
```

Individual resource responses return the full schema object.

## Role-Based Access Control

| Role | Can Access |
|------|-----------|
| `CUSTOMER` | Auth endpoints, user profile, cravings, clusters, offers (browse), orders (own), reviews, complaints |
| `SELLER` | Auth endpoints, seller dashboard, offers (create/update/status), batches, listings, food drops, orders (seller view), dashboard |
| `VERIFIED_SELLER` | SELLER + requires `verification_status == "APPROVED"` |
| `ADMIN` | All endpoints |

## Idempotency

Order creation is idempotent via `idempotency_key` field. Same key returns existing order with 409 Conflict.

## Reservation Workflow

1. Customer creates order → backend validates offer inventory
2. Offer `portions_total` decremented by `order.quantity`
3. Order status flows: `confirmed` → `preparing` → `ready` → `out_for_delivery` → `delivered`
4. Seller updates status via `/api/v1/orders/{order_id}/status`
5. Customer can cancel while in `confirmed`/`confirmed`/`preparing` state

## Demand Circle Workflow

1. Customer submires craving → parsed via `/api/v1/cravings/parse`
2. Customer confirms → craving saved → cluster created/joined
3. Seller sees compatible clusters → submits offer
4. Customer sees offer → reserves portions → order created
5. Seller confirms batch → portions confirmed
6. Order status advanced by seller