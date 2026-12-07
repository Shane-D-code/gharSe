# GharSe Seller Onboarding Guide

## Overview
This guide explains the seller onboarding process for GharSe, from application through to approved 
operation on the marketplace. The process ensures food-business compliance, verification, and readiness 
to receive customer orders.

**Pilot Scope**: 2-3 approved sellers with limited menu items and operating hours.

**Production Scope**: Full seller marketplace with verification management, suspension, and onboarding 
pipeline.

---

## 1. Seller Application

### 1.1 Required Information
Sellers must provide the following during registration:

| Field | Description | Example |
|-------|-------------|---------|
| **kitchen_name** | Legal or brand name of the kitchen | "Maa's Rasoi" |
| **contact** | Primary contact person name | "Sunita Sharma" |
| **phone** | Contact phone number (India format) | "+91 98450 12345" |
| **email** | Contact email address | "sunita@example.com" |
| **area_id** | Associated area/neighborhood UUID | "area-indiranagar-001" |
| **cuisines** | Array of cuisine types offered | `["Punjabi", "North Indian"]` |
| **daily_capacity** | Maximum portions per day | `24` |
| **service_radius_km** | Maximum delivery radius in km | `3.0` |
| **fssai_number** | FSSAI license number (India) | `"FSSAI/123456"` |
| **hygiene_declaration** | Hygiene compliance declaration (boolean) | `true` |
| **profile_image** | Optional photo of kitchen/food | URL or upload |
| **description** | Optional business description | "Home-cooked meals with love" |

### 1.2 Registration Endpoint
```
POST /api/v1/auth/signup
```
**Request Body**:
```json
{
  "email": "sunita@example.com",
  "phone": "+91 98450 12345",
  "password": "string",
  "name": "Sunita Sharma",
  "role": "SELLER"
}
```

### 1.3 Seller Registration (follows signup)
```
POST /api/v1/sellers/register
```
**Request Body**:
```json
{
  "kitchen_name": "Maa's Rasoi",
  "contact": "Sunita Sharma",
  "area_id": "uuid-of-area",
  "cuisines": ["Punjabi", "North Indian"],
  "daily_capacity": 24,
  "service_radius_km": 3.0,
  "fssai_number": "FSSAI/123456",
  "hygiene_declaration": true
}
```

**Status**: ✅ VERIFIED IN DEMO MODE
- Seller profile created with `verification_status=APPROVED`
- Pending seller also supported via `verification_status=PENDING`
- Suspended seller supported via `verification_status=SUSPENDED`

### 1.4 Verification Status Workflow
| Status | Meaning | Can Create Offers? | Can Receive Recommendations? |
|--------|---------|-------------------|------------------------------|
| `APPROVED` | Fully verified and approved | ✅ Yes | ✅ Yes (with freshness scoring) |
| `PENDING` | Application under review | ❌ No | ❌ No |
| `SUSPENDED` | Suspended due to violation | ❌ No | ❌ No |
| `REJECTED` | Application rejected | ❌ No | ❌ No |

**Dependency**: `require_verified_seller` checks both `verification_status == APPROVED` AND `is_suspended == False`.

---

## 2. Document Upload

### 2.1 Required Documents
Sellers must upload the following documents for verification:

| Document Type | Description | Accepted Formats |
|--------------|-------------|------------------|
| **FSSAI Certificate** | Food Safety and Standards Authority of India license | PDF, JPG, PNG (max 5MB) |
| **Hygiene Declaration** | Signed hygiene compliance form | PDF, JPG, PNG (max 5MB) |
| **Kitchen Photo** | Image of the cooking/kitchen area | JPG, PNG (max 5MB) |
| **ID Proof** | Government-issued ID (optional but recommended) | PDF, JPG, PNG (max 5MB) |
| **Business License** | Optional: local business registration | PDF, JPG, PNG (max 5MB) |

### 2.2 Document Upload Endpoint
```
POST /api/v1/sellers/documents
```
**Request Body**:
```json
{
  "document_type": "FSSAI_CERTIFICATE",  // or HYGENE_DECLARATION, KITCHEN_PHOTO, ID_PROOF, BUSINESS_LICENSE
  "storage_path": "fssai/123456/certificate.pdf",  // path in Supabase Storage
  "review_status": "PENDING"  // automatically set; admin reviews later
}
```

### 2.3 Storage Bucket
- **Bucket name**: `gharse-files` (configured in Supabase Storage)
- **Path structure**: `fssai/{fssai_number}/{document_type}.jpg`
- **Access**: Frontend uploads via pre-signed URL (service-role key never exposed to browser)
- **Backend mediation**: Backend generates pre-signed URLs; frontend uploads directly to Supabase Storage

### 2.3 Document Review
1. Admin reviews uploaded documents via admin endpoints
2. `review_status` updated: `PENDING` → `APPROVED` or `REJECTED`
3. If rejected, seller notified with reason; can re-upload
4. Once all required documents approved, seller verification status can be set to `APPROVED`

---

## 3. Admin Approval and Rejection

### 3.1 Admin Review Endpoints
```
GET /api/v1/admin/sellers/pending  - List all pending sellers
GET /api/v1/admin/sellers/{id}      - Get seller details
PATCH /api/v1/sellers/{id}/verify   - Approve seller (set verification_status=APPROVED)
PATCH /api/v1/sellers/{id}/reject   - Reject seller (set verification_status=REJECTED)
PATCH /api/v1/sellers/{id}/suspend  - Suspend seller (set is_suspended=True)
```

### 3.2 Approval Process
1. Seller submits application + documents
2. Admin reviews application completeness
3. Admin approves: `PATCH /api/v1/sellers/{id}/verify`
   - Sets `verification_status = APPROVED`
   - Seller can now create offers and receive recommendations
4. Admin rejects: `PATCH /api/v1/sellers/{id}/reject`
   - Sets `verification_status = REJECTED`
   - Seller notified; cannot create offers until reapplying
5. Admin suspends: `PATCH /api/v1/sellers/{id}/suspend`
   - Sets `is_suspended = True`
   - Seller immediately loses offer-creating ability
   - Existing offers remain visible but no new recommendations

### 3.3 Seller Notification
- Seller notified via dashboard notification when application status changes
- Notification types: `APPLICATION_APPROVED`, `APPLICATION_REJECTED`, `APPLICATION_SUSPENDED`
- Frontend `useGharSeStore` tracks notifications

---

## 4. Seller Suspension

### 4.1 When to Suspend
Sellers may be suspended for:
- Repeated food-safety violations
- Customer complaints substantiated with evidence
- Failure to meet capacity commitments (consistently over/under capacity)
- Expired verification (FSSAI license expired)
- Non-compliance with hygiene standards
- Fraudulent activity or false claims

### 4.2 Suspension Effect
| Feature | Effect When Suspended |
|---------|---------------------|
| Create offers | ❌ Blocked (`require_verified_seller` returns 403) |
| Receive recommendations | ❌ Blocked (verification freshness = 0.1) |
| Existing offers | ✅ Visible but no new recommendations |
| Existing orders | ✅ Seller can still advance order status |
| Seller dashboard | ✅ Visible but limited functionality |
| Profile visibility | ✅ Still visible to customers |

### 4.3 Reinstatement
1. Seller addresses issue (renews FSSAI, fixes hygiene concerns, responds to complaints)
2. Admin reviews case: `PATCH /api/v1/sellers/{id}/verify`
3. Sets `is_suspended = False`, `verification_status = APPROVED`
4. Seller can create offers and receive recommendations again

---

## 5. Menu and Availability Management

### 5.1 Dish/CMenu Item Management
Sellers manage their menu through:

```
GET /api/v1/sellers/me              - View seller profile and dashboard
GET /api/v1/listings                 - View own listings (requires verified seller)
POST /api/v1/listings               - Create new listing/dish
PATCH /api/v1/listings/{id}         - Update existing listing
DELETE /api/v1/listings/{id}        - deactivate listing (soft delete)
```

### 5.2 Listing Fields
| Field | Description | Example |
|-------|-------------|---------|
| **dish_name** | Canonical name of the dish | "Butter Chicken" |
| **cuisine** | Cuisine type | "Punjabi" |
| **price** | Price per portion (in paise/INR) | `35000` (₹350) |
| **ingredients** | Array of ingredients | `["chicken", "tomato", "spices"]` |
| **allergens** | Array of allergens | `["dairy", "nuts"]` |
| **daily_quantity** | Total portions available per day | `50` |
| **active** | Whether listing is active | `true` |

### 5.3 Availability Management
- **Daily capacity**: Set in seller profile (`daily_capacity`) - total portions across all dishes
- **Listing daily_quantity**: Portions available for this specific dish per day
- When a customer reserves portions, `offer.portions_reserved` and corresponding `listing.daily_quantity` 
  are decremented
- Seller can deactivate a listing (`active=false`) when dish is unavailable
- Seller can reduce `daily_quantity` or `daily_capacity` at start of day

### 5.4 Pricing
- **Price per portion**: Set per listing (in paise/INR, stored as integer)
- **Example**: `price: 35000` means ₹350 per portion
- **Price range**: Should be consistent with cuisine type and area
- **No dynamic pricing** in MVP; price set per listing and fixed for the day

---

## 6. Pricing and Capacity

### 6.1 Price Setting
- Price per portion is set at the listing level
- Stored as integer in paise (₹100 = 10000 paise)
- Example price values:
  - ₹50 portion → `price: 5000`
  - ₹150 portion → `price: 15000`
  - ₹350 portion → `price: 35000`

### 6.2 Capacity Enforcement
- **Seller daily_capacity**: Maximum total portions across all dishes per day (from seller profile)
- **Listing daily_quantity**: Portions of this specific dish available today
- **Offer portions_total**: Total portions seller is offering for this specific craving/demand circle
- **Validation checks**:
  - `offer.portions_total <= offer.cluster.seller.daily_capacity` (enforced via `require_verified_seller`)
  - `portions_reserved` incremented per order; never exceed `portions_total`
  - `portions_reserved` decremented on cancellation

### 6.3 Capacity Update
Sellers can update their daily capacity:
```
PATCH /api/v1/sellers/me
```
or update listing:
```
PATCH /api/v1/listings/{id}
```
- Cannot reduce capacity below current `portions_reserved`
- Backend check: `if request.portions_total < offer.portions_reserved: raise 400`

---

## 7. Food Safety and Allergen Information

### 7.1 Required Food-Safety Data
Each seller must provide:
- **FSSAI number**: Valid FSSAI license (verified during onboarding)
- **Hygiene declaration**: Signed declaration (`true`/`false` during registration)
- **Kitchen photo**: Image of cooking area (uploaded during onboarding)
- **Allergen information**: Per-dish allergen list

### 7.2 Allergen Storage
Allergen information stored at multiple levels:

| Level | Field | Model | Example |
|-------|-------|-------|---------|
| **Dish/Listings** | `ingredients` | `listings.ingredients` | `["chicken", "onion", "ginger"]` |
| **Dish/Listings** | `allergens` | `listings.allergens` | `["dairy", "nuts"]` |
| **Offers** | `ingredients` | `offers.ingredients` | `["chicken", "tomato"]` |
| **Offers** | `allergens` | `offers.allergens` | `["dairy"]` |
| **Food Drops** | `ingredients` | `food_drops.ingredients` | `["paneer", "spinach"]` |
| **Food Drops** | `allergens` | `food_drops.allergens` | `["nuts"]` |

### 7.3 Allergen Exposure to Customers
When a customer browses offers or creates an order:
- Allergen information displayed for each offer/listing/food drop
- Customers can filter by allergen exposure
- Incompatible allergens can be flagged during order creation

### 7.4 Diet Compatibility
In addition to allergens, diet compatibility is enforced:
- **Veg/Non-veg**: Hard compatibility check in clustering (non-veg customers can't join veg clusters)
- **Vegan**: Additional filter (if implemented)
- **Jain**: Additional filter (if implemented)
- **Budget**: Budget overlap check in recommendation engine

---

## 8. Seller Dashboard

### 8.1 Dashboard Endpoints
```
GET /api/v1/sellers/dashboard  - Seller demand dashboard (requires verified_seller)
GET /api/v1/sellers/offers     - View own offers (requires verified_seller)
GET /api/v1/sellers/orders     - View own orders (requires verified_seller)
GET /api/v1/sellers/demand     - See compatible demand clusters (requires verified_seller)
```

### 8.2 Dashboard Data
- **Compatible demand**: Clusters near the seller's service radius that match dietary preferences
- **Offer management**: Create, update, and cancel offers
- **Order management**: View all orders, advance status (PREPARING → READY → FULFILLED)
- **Earnings**: Revenue from completed orders
- **Notifications**: New cravings, order updates, complaints
- **Seller metrics**: Daily capacity utilization, portion reservations, conversion rate

### 8.3 Real-Time Data (Pilot)
- Polling-based updates (refetchOnWindowFocus, refetchOnReconnect)
- Order status visible as it advances: RESERVED → CONFIRMED → PREPARING → READY → FULFILLED
- New cravings appear in compatible demand list

---

## 9. Pilot-Specific Seller Requirements

For the campus pilot, sellers must additionally provide:

1. **Campus area service**: Must operate within designated campus area
2. **Limited menu**: 2-3 dishes maximum during pilot
3. **Operating hours**: Define specific hours for order placement and preparation
4. **Portion limits**: Maximum 5 portions per order, 3 portions per customer per day
5. **Feedback willingness**: Willing to provide feedback on pilot experience
6. **FSSAI compliance**: Current and valid FSSAI license for pilot duration

### 9.1 Pilot Seller Onboarding Checklist
- [ ] Submit seller application via `POST /api/v1/auth/signup` with `role=SELLER`
- [ ] Complete seller registration via `POST /api/v1/sellers/register`
- [ ] Upload FSSAI certificate document
- [ ] Upload hygiene declaration document
- [ ] Upload kitchen photo document
- [ ] Admin reviews and approves documents
- [ ] Admin sets verification_status=APPROVED
- [ ] Seller sets operating hours and limited menu (2-3 dishes)
- [ ] Pilot terms acknowledged and accepted
- [ ] First offer created and made visible to pilot customers

---

## 10. FAQ

### Q: How long does verification take?
A: Typically 1-3 business days after document submission, depending on admin review queue.

### Q: What happens if my FSSAI license expires?
A: Your seller account will be flagged and eventually suspended. You must renew your FSSAI license 
and submit updated documentation for reinstatement.

### Q: Can I change my prices after going live?
A: Yes, you can update listing prices via the admin endpoint. Changes take effect immediately for new 
orders; existing confirmed orders retain original pricing.

### Q: What if I need to temporarily stop accepting orders?
A: You can deactivate individual listings (`active: false`) or reduce your daily capacity. You can also 
become temporarily suspended with admin approval; existing orders can still be completed.

### Q: How are allergen complaints handled?
A: Customers can flag allergen issues through the complaint system. Admins review and investigate; 
if validated, seller may be warned or suspended depending on severity.

### Q: Do I need to pay commissions to GharSe?
A: The pilot does not include real payments (no payment provider configured). Post-pilot, commission 
structure will be defined and approved by marketplace governance.