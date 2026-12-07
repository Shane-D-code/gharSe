# GharSe Pilot Operations Playbook

## Overview
This playbook defines the day-to-day operations for the GharSe campus pilot, including order 
management, complaint handling, cancellation processes, and admin responsibilities. 

**Pilot Duration**: 2-4 weeks (campus pilot period)
**Pilot Scale**: 2-3 sellers, 5-10 customers
**Payment**: Demo pricing only (no real payments)

---

## 1. Daily Operations Workflow

### 1.1 Morning Startup (Seller)
1. Seller logs into dashboard (`GET /api/v1/sellers/dashboard`)
2. Reviews new cravings/compatible demand clusters
3. Reviews pending orders from previous day
4. Checks inventory: daily capacity vs. portions reserved
5. Updates daily capacity or deactivates dishes if needed
6. Starts accepting orders for the day

### 1.2 Morning Startup (Customer)
1. Customer logs into app
2. Browses available cravings/demand circles
3. Submits craving for desired dish (or joins existing circle)
4. Reviews offers from verified sellers
5. Reserves portions (creates order)
6. Receives confirmation and order tracking

### 1.3 Order Fulfillment Workflow
```
Order Creation → RESERVED → CONFIRMED → PREPARING → READY → FULFILLED
```

**Status Transitions** (seller-initiated via `PATCH /api/v1/orders/{id}/status`):
| From → To | Valid | Action |
|-----------|-------|--------|
| RESERVED → CONFIRMED | ✅ | Seller confirms order |
| RESERVED → CANCELLED | ✅ | Seller or customer cancels |
| CONFIRMED → PREPARING | ✅ | Seller starts preparation |
| CONFIRMED → CANCELLED | ✅ | Seller or customer cancels |
| PREPARING → READY | ✅ | Food ready for delivery/pickup |
| PREPARING → CANCELLED | ✅ | Food no longer needed |
| READY → OUT_FOR_DELIVERY | ✅ | Out for delivery (or READY_FOR_PICKUP) |
| READY_FOR_PICKUP → FULFILLED | ✅ | Customer picked up |
| OUT_FOR_DELIVERY → FULFILLED | ✅ | Delivery completed |
| FULFILLED → (any) | ❌ | Terminal state |
| CANCELLED → (any) | ❌ | Terminal state |

### 1.4 Order Status Advancement (Seller)
Seller advances order status via dashboard or API:
```
PATCH /api/v1/orders/{id}/status
{
  "status": "CONFIRMED"  // or any valid next transition
}
```

**Backend enforcement**: `advance_order_status()` validates transitions and:
- Creates `OrderEvent` record for audit trail
- Decrements `offer.portions_reserved` on CANCELLED
- Increments `cluster.confirmed_reservations` on FULFILLED
- Returns 400 for invalid transitions

---

## 2. Complaint Handling

### 2.1 Complaint Types
| Complaint Type | Description | Severity Levels |
|---------------|-------------|-----------------|
| `FOOD_QUALITY` | Taste, temperature, presentation issues | 1 (minor) - 5 (critical) |
| `ALLERGEN_REACTION` | Unexpected allergen exposure | 1-5 (medical attention may be needed) |
| `DELIVERY_LATE` | Order arrived later than expected | 1-5 |
| `PORTION_INSUFFICIENT` | Fewer portions than ordered | 1-5 |
| `FOOD_SAFETY` | Concerns about food safety/hygiene | 1-5 (highest priority) |
| `SERVICE_RUDE` | Rude behavior from seller/rider | 1-5 |
| `PRICE_DISPUTE` | Disagreement over pricing | 1-5 |

### 2.2 Creating a Complaint
```
POST /api/v1/complaints
```
**Request Body**:
```json
{
  "order_id": "order-uuid",
  "complaint_type": "FOOD_QUALITY",
  "severity": 3,
  "description": "Curry was too spicy for my tolerance level",
  "customer_id": "customer-uuid"
}
```

### 2.3 Complaint Review Workflow
1. Customer submits complaint (frontend or admin-assisted)
2. Complaint record created in PostgreSQL `complaints` table
3. `status`: `PENDING` (initial)
4. Assigned to admin for review
5. Admin reviews:
   - Validates complaint with order details
   - Contacts seller if clarification needed
   - Determines resolution
6. Admin updates complaint status:
   - `RESOLVED` - complaint addressed
   - `REJECTED` - complaint unfounded
   - `PENDING` - more information needed
7. `resolution` field: description of action taken
8. Seller and customer notified of resolution

### 2.4 Resolution Outcomes
| Outcome | Action |
|---------|--------|
| `REFUND` | Customer refunded (pilot: demo credit only) |
| `REPLACEMENT` | Replacement order offered |
| `WARNING` | Seller warned; no financial action |
| `SUSPENSION` | Seller suspended (for severe/recurring issues) |
| `NOTHING` | No action taken; complaint closed |

---

## 3. Cancellation Process

### 3.1 When Customers Can Cancel
Customers can cancel orders while order status is in:
- `RESERVED` - order created, not yet confirmed
- `CONFIRMED` - order confirmed, preparation not started
- `PREPARING` - food being prepared (earlier is better)

**Cannot cancel** when status is: `READY`, `OUT_FOR_DELIVERY`, `FULFILLED`

### 3.2 Customer-Initiated Cancellation
```
POST /api/v1/orders/{id}/cancel
```
or via dashboard UI.

**Effects**:
1. Order status set to `CANCELLED`
2. `OrderEvent` created with `CANCELLED` status
3. `offer.portions_reserved` decremented (portions returned to offer)
4. `cluster.confirmed_reservations` decremented (if cluster member)
5. `batch.confirmedPortions` decremented (if batch plan involved)
6. Customer notified: "Reservation cancelled"
7. Seller notified: "Order cancelled by customer"

### 3.3 Seller-Initiated Cancellation
Seller can cancel via `PATCH /api/v1/orders/{id}/status` with status `CANCELLED`.

**Same effects** as customer-initiated cancellation.

### 3.4 Idempotency
- Same `idempotency_key` submitted twice returns 409 Conflict
- Only one order record persists
- No duplicate cancellations or double-portion returns

---

## 4. Admin Operations

### 4.1 Daily Admin Checklist
1. Review new complaints submitted since last shift
2. Review pending seller applications
3. Review orders needing status advancement
4. Check seller capacity utilization
5. Verify no over-subscription (portions_reserved > portions_total)
6. Review cancellation reasons and trends
7. Check for any fraudulent or suspicious activity
8. Verify food-safety documents are current

### 4.2 Admin Endpoints
```
GET /api/v1/complaints/admin/list  - List all complaints (requires admin)
GET /api/v1/admin/sellers/pending  - List pending sellers (requires admin)
PATCH /api/v1/sellers/{id}/verify   - Approve seller
PATCH /api/v1/sellers/{id}/reject   - Reject seller
PATCH /api/v1/sellers/{id}/suspend  - Suspend seller
GET /api/v1/orders               - List all orders (requires admin or authentication)
```

### 4.3 Escalation Procedures
| Situation | Immediate Action | Escalate To |
|-----------|-----------------|-------------|
| Severe food-safety complaint | Suspend seller immediately | Tech lead + food safety compliance |
| Repeated customer complaints (3+) | Warning to seller | Operations manager |
| Seller capacity consistently missed | Reduce seller cohort size | Product manager |
| System errors or data corruption | Halt affected operations | DevOps on-call |
| Payment disputes (if configured) | Issue demo credit | Finance + legal |

---

## 5. Pilot Communication Protocols

### 5.1 Customer Communications
| Channel | Purpose | Frequency |
|---------|---------|-----------|
| In-app notifications | Order status, complaints resolved, offers new | As needed (push/toast) |
| Email | Welcome instructions, pilot terms, important updates | Daily/weekly digest |
| In-app chat | Direct communication with seller (if implemented) | As needed |

### 5.2 Seller Communications
| Channel | Purpose | Frequency |
|---------|---------|-----------|
| In-app notifications | New cravings, orders, complaints, admin messages | As needed |
| Email | Onboarding instructions, policy updates | Weekly |
| Dashboard | Analytics, metrics, order overview | Real-time |

### 5.3 Admin Communications
| Channel | Purpose | Frequency |
|---------|---------|-----------|
| Dashboard alerts | System issues, thresholds exceeded | Real-time |
| Email | Policy changes, governance updates | As needed |
| Team channel | Internal coordination | As needed |

---

## 6. Data and Metrics Tracking

### 6.1 Required Event Tracking
The following events must be tracked for pilot analytics:

| Event | Description | Data Captured |
|-------|-------------|---------------|
| `craving_submission` | Customer submits craving (natural language) | timestamp, raw_text, dish, cuisine, portions, area |
| `craving_matching` | AI cluster formed for craving | timestamp, cluster_id, compatible_cravings, diet_compatibility |
| `cluster_formation` | Demand circle created | timestamp, customer_count, total_portions, area, budget_overlap |
| `offer_creation` | Seller creates offer | timestamp, price_per_portion, portions_total, daily_capacity, cuisine_fit |
| `offer_acceptance` | Customer reserves portions | timestamp, portions_reserved, customer_id, offer_id |
| `reservation` | Order created (synonym for offer_acceptance) | timestamp, order_id, idempotency_key, status |
| `cancellation` | Order cancelled | timestamp, order_id, cancellation_type (customer/seller), reason |
| `fulfilment` | Order marked FULFILLED | timestamp, order_id, completion_time, delivery_pickup |
| `repeat_usage` | Customer places second order | timestamp, customer_id, time_since_first_order, items_ordered |
| `complaint_submitted` | Customer files complaint | timestamp, complaint_type, severity, order_id, resolved_status |
| `complaint_resolved` | Admin resolves complaint | timestamp, complaint_id, resolution, action_taken |

### 6.2 Protected Information
- **Personal information not logged**: phone numbers, exact addresses, email content
- **Sensitive data not stored**: payment information (none in pilot), full IDs in logs
- **Anonymous tracking**: Customer/seller IDs used only for correlation, not displayed in raw form
- **GDPR/privacy compliance**: No sharing of personal data with third parties

### 6.3 Metrics Dashboard
Pilot operations dashboard shows real-time:
- Active orders by status (RESERVED, CONFIRMED, PREPARING, READY, FULFILLED, CANCELLED)
- Open complaints by type and severity
- Seller capacity utilization (% of daily_capacity used)
- Offer creation and acceptance rates
- Customer repeat usage rate
- Top dishes/cuisines ordered
- Peak ordering times

---

## 7. End-of-Day Procedures

### 7.1 Seller End-of-Day
1. Review all orders and complete fulfilment (mark FULFILLED or CANCELLED)
2. Review portions reserved vs. daily capacity
3. Deactivate dishes that ran out of stock (`listing.active = false`)
4. Submit end-of-day summary via dashboard
5. Upload next-day menu if different
6. Review and respond to any new complaints

### 7.2 Customer End-of-Day
1. Review order statuses and expected completion times
2. Cancel any orders no longer needed (before READY status)
3. Provide feedback on ordering experience
4. Rate dishes and sellers (if rating system implemented)
5. Note favorite sellers for future orders

### 7.3 Admin End-of-Day
1. Review all open complaints and resolve or escalate
2. Review seller performance (capacity utilization, cancellation rate, complaint rate)
3. Generate pilot metrics report
4. Check for any data inconsistencies or system errors
5. Prepare briefing for next pilot day
6. Review two-browser-session E2E test results (if automated)

---

## 8. Emergency Procedures

### 7.1 Food Safety Emergency
**Situation**: Customer reports foodborne illness, severe allergen reaction, or contamination risk
1. **Immediate**: Suspend seller via `PATCH /api/v1/sellers/{id}/suspend`
2. **Document**: Create complaint record with `FOOD_SAFETY` type, severity 5
3. **Investigate**: Review kitchen photos, FSSAI documentation, customer reports
4. **Resolve**: Either reinstate seller with corrective action or keep suspended
5. **Report**: Escalate to food safety compliance team
6. **Communicate**: Inform affected customers; issue demo credits if applicable

### 7.2 System Emergency
**Situation**: Database corruption, API outages, security concern
1. **Assess**: Identify scope and impact of issue
2. **Document**: Create incident report with timeline
3. **Mitigate**: Apply immediate fix (rollbacks, feature flags, disable endpoints)
4. **Communicate**: Inform team; update pilot participants if user-facing
5. **Restore**: Recover from last known good backup if needed
6. **Post-mortem**: Document root cause and prevention measures

### 7.3 Participant Emergency
**Situation**: Customer or seller reports personal emergency, harassment, or safety concern
1. **Immediate**: Take report seriously; document with complaint record
2. **Suspend**: If appropriate, suspend involved party temporarily
3. **Support**: Provide resources or referrals as appropriate
4. **Admin review**: Review by ops team within 24 hours
5. **Resolution**: Determine appropriate action (permanent suspension, warning, etc.)
6. **Confidentiality**: Handle with strict confidentiality; limit information sharing

---

## 9. Pilot Termination Procedures

### 9.1 Graceful Shutdown
1. **Announce**: Give sellers and customers 1-week notice before pilot end
2. **Freeze**: Stop new order reservations 48 hours before end
3. **Complete**: Allow existing orders to finish (fulfil or cancel)
4. **Data export**: Export all pilot data for analysis (anonymized)
5. **Suspend**: Deactivate pilot accounts or convert to permanent accounts
6. **Thank**: Send thank-you to pilot participants

### 9.2 Data Retention
- **Pilot data**: Retain 90 days for analysis, then archive or delete per governance policy
- **User data**: Retain per Supabase retention policy and privacy consent
- **Complaint records**: Retain for 1 year (liability coverage)
- **Performance metrics**: Retain for continuous improvement

### 9.3 Transition to Production
Pilot participants (sellers and customers) may be offered:
- Continued use at pilot pricing for transition period
- Priority onboarding to full marketplace
- Feedback incorporation into production features
- Free or discounted first orders during transition

---

## 10. Quick Reference Commands

### API Quick Reference (Pilot)

**Customer**:
```bash
# Signup
curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","phone":"+91 98450 12345","password":"password123","name":"Customer","role":"CUSTOMER"}'

# Login
curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"password123"}'

# Create craving
curl -s -X POST http://localhost:8000/api/v1/cravings/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"raw_text":"I want paneer butter chicken","role":"CUSTOMER"}'

# Join cluster
curl -s -X POST http://localhost:8000/api/v1/clusters/{id}/join \
  -H "Authorization: Bearer <token>"

# Reserve order
curl -s -X POST http://localhost:8000/api/v1/orders/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"offer_id":"offer-uuid","quantity":2,"fulfilment":"pickup","address":"Home","notes":""}'

# Cancel order
curl -s -X POST http://localhost:8000/api/v1/orders/{id}/cancel \
  -H "Authorization: Bearer <token>"
```

**Seller**:
```bash
# Signup
curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","phone":"+91 98450 12345","password":"password123","name":"Seller","role":"SELLER"}'

# Login + register
curl -s -X POST http://localhost:8000/api/v1/sellers/register \
  -H "Content-Type: application/json" \
  -d '{"kitchen_name":"Maa's Rasoi","contact":"Sunita Sharma","area_id":"area-uuid","cuisines":["Punjabi","North Indian"],"daily_capacity":24,"service_radius_km":3.0,"fssai_number":"FSSAI/123456","hygiene_declaration":true}'

# Create offer
curl -s -X POST http://localhost:8000/api/v1/offers/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"dish":"Paneer Butter Chicken","cuisine":"Punjabi","price":35000,"portions":8,"day":"monday","time":"lunch","fulfilment":["pickup"],"ingredients":["paneer","tomato","spice"],"allergens":["dairy"],"circleId":"circle-uuid","image":"image-url"}'

# Advance order status
curl -s -X PATCH http://localhost:8000/api/v1/orders/{id}/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"CONFIRMED"}'
```

**Admin**:
```bash
# List pending sellers
curl -s http://localhost:8000/api/v1/admin/sellers/pending \
  -H "Authorization: Bearer <admin-token>"

# Approve seller
curl -s -X PATCH http://localhost:8000/api/v1/sellers/{id}/verify \
  -H "Authorization: Bearer <admin-token>"

# List complaints
curl -s http://localhost:8000/api/v1/complaints/admin/list \
  -H "Authorization: Bearer <admin-token>"

# Advance order status (any order)
curl -s -X PATCH http://localhost:8000/api/v1/orders/{id}/status \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"CONFIRMED"}'
```