# GharSe Pilot Metrics

## Overview
This document defines the metrics to be tracked during the GharSe campus pilot. Metrics cover 
workflow events, performance, and success criteria for determining pilot viability and progression 
to production.

**Pilot Duration**: 2-4 weeks
**Pilot Scale**: 2-3 sellers, 5-10 customers
**Metrics Collection**: Event tracking as defined in PILOT_OPERATIONS_PLAYbook.md

---

## 1. Core Workflow Metrics

### 1.1 Craving Submission
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `craving_submission_total` | Total cravings submitted by all customers | ≥ 20 over pilot period | API: `POST /api/v1/cravings/` |
| `craving_submission_per_day` | Average cravings per day | ≥ 5 per day | Daily aggregate |
| `craving_submission_unique_dishes` | Unique dish types craved | ≥ 5 different dishes | Parsing: `app/ai/parser.py` |
| `craving_submission_hinglish` | Cravings in Hinglish/Indian languages | ≥ 30% of total | Parser: Hinglish support |

### 1.2 Craving Matching (Cluster Formation)
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `cluster_formation_total` | Total clusters formed | ≥ 8 over pilot period | AI: `app/ai/clustering.py` |
| `cluster_formation_per_craving` | % of cravings that form a cluster | ≥ 70% | Clustering service |
| `cluster_formation_diet_compatible` | % clusters diet-compatible | 100% (hard check) | Clustering: `_diet_compatible()` |
| `cluster_formation_geographic` | % clusters within 3km radius | ≥ 80% | Clustering: `_distance_score()` |
| `cluster_formation_budget` | % clusters with budget overlap | ≥ 70% | Clustering: `_budget_overlap()` |

### 1.3 Offer Creation and Acceptance
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `offer_creation_total` | Total offers created by sellers | ≥ 10 over pilot period | API: `POST /api/v1/offers/` |
| `offer_creation_per_seller` | Average offers per seller | ≥ 3 per seller | Seller dashboard |
| `offer_acceptance_total` | Total offers accepted (reservations made) | ≥ 15 over pilot period | API: `POST /api/v1/orders/` |
| `offer_acceptance_rate` | Acceptances / Offers created | ≥ 50% | Calculated: offer_acceptance/offer_creation |
| `offer_acceptance_per_seller` | Acceptances per seller | ≥ 5 per seller | Dashboard |

### 1.4 Reservation and Order Fulfillment
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `reservation_total` | Total reservations/orders created | ≥ 15 over pilot period | API: `POST /api/v1/orders/` |
| `reservation_per_customer` | Average orders per customer | ≥ 1.5 per customer | Customer dashboard |
| `fulfilment_total` | Orders marked FULFILLED | ≥ 80% of reservations | API: order status transitions |
| `fulfilment_rate` | Fulfilment rate / total reservations | ≥ 70% | Calculated from order_events |
| `cancellation_total` | Total cancellations (customer + seller) | ≤ 8 over pilot period | API: `POST /orders/{id}/cancel` or `PATCH /orders/{id}/status` with CANCELLED |
| `cancellation_rate` | Cancellations / total reservations | ≤ 30% | Calculated |
| `cancellation_customer_rate` | Customer-initiated cancellations | ≤ 20% | Calculated from actor_id in order_events |
| `cancellation_seller_rate` | Seller-initiated cancellations | ≤ 10% | Calculated from actor_id in order_events |

### 1.5 Order Status Transition Metrics
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `transition_RESERVED_CONFIRMED` | % orders CONFIRMED from RESERVED | ≥ 60% | order_events table |
| `transition_CONFIRMED_PREPARING` | % orders PREPARING from CONFIRMED | ≥ 50% | order_events table |
| `transition_PREPARING_READY` | % orders READY from PREPARING | ≥ 70% | order_events table |
| `transition_READY_FULFILLED` | % orders FULFILLED from READY | ≥ 80% | order_events table |
| `transition_any_CANCELLED` | % orders CANCELLED at any stage | ≤ 30% | order_events table |

---

## 2. Seller Performance Metrics

### 2.1 Seller Capacity and Utilization
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `seller_daily_capacity_total` | Total daily capacity across all pilot sellers | 2 sellers × 24 portions = 48 | Seller profiles |
| `seller_daily_capacity_used` | Total portions actually reserved | ≤ 48 (should be ≤ capacity) | Order service: `portions_reserved` |
| `seller_capacity_utilization` | Used / Total capacity | 30-70% (healthy range) | Calculated |
| `seller_offer_creation_total` | Offers created per seller | ≥ 2 per pilot seller | Dashboard: `GET /api/v1/sellers/offers` |
| `seller_order_fulfilment_rate` | Orders fulfilled / orders confirmed | ≥ 80% | order status transitions |
| `seller_cancellation_rate` | Orders cancelled / orders created | ≤ 15% | order_events: actor_id = seller |
| `seller_avg_order_value` | Average revenue per order (demo pricing) | ₹200-400 range | Calculated from order totals |

### 2.2 Seller Food-Safety Compliance
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `seller_fssai_valid` | Sellers with current FSSAI certificate | 100% (2/2) | Admin review: `seller_documents.review_status` |
| `seller_hygiene_declared` | Sellers with hygiene declaration = true | 100% (2/2) | Seller registration |
| `seller_allergen_info_complete` | Sellers with allergen info for all dishes | 100% (2/2) | Listing: `ingredients`, `allergens` fields |
| `complaint_rate_food_safety` | Food-safety complaints / total orders | 0 (0%) | Complaints: `complaint_type = FOOD_SAFETY` |

### 2.3 Seller Responsiveness
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `seller_response_to_complaint` | % complaints responded to within 24h | ≥ 80% | Complaints: `resolution`, `resolution_time` |
| `seller_offer_update_response` | % offer status updates acknowledged | ≥ 90% | Dashboard notifications |
| `seller_end_of_day_summary_submitted` | Sellers submitting EOD summary | 100% (2/2) | Dashboard: `confirmBatch` equivalent |

---

## 3. Customer Experience Metrics

### 3.1 Customer Engagement
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `customer_acquisition_total` | Total unique customers | 5-10 pilot participants | Auth: user accounts |
| `customer_repeat_usage` | Customers placing ≥ 2 orders | ≥ 60% (3/5 customers) | Auth orders: `customerId` correlation |
| `customer_orders_per_user` | Average orders per customer | ≥ 2 | Calculated from orders table |
| `customer_return_rate` | Customers who order again within 7 days | ≥ 50% | Timestamp correlation |
| `customer_satisfaction_score` | Post-order satisfaction (if survey implemented) | ≥ 4/5 | Optional survey |

### 3.2 Discovery and Matching
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `dishes_discovered_total` | Unique dishes customers tried | ≥ 8 different dishes | Orders: `dish` field |
| `cuisines_explored` | Unique cuisines tried by customers | ≥ 3 different cuisines | Orders: `cuisine` field |
| `offer_visibility_rate` | % of offers that receive at least 1 reservation | ≥ 70% | Offers: count orders per offer |
| `matching_accuracy` | % reservations where dish matches craving | ≥ 80% | Correlation: craving.dish vs. order.dish |

### 3.3 Satisfaction and Net Promoter
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `nps_score` | Net Promoter Score (if survey) | ≥ 30 (positive) | Optional survey |
| `satisfaction_response_rate` | Survey respondents / total customers | ≥ 50% | Optional survey |
| `ease_of_use_score` | Self-rated ease of use (1-5) | ≥ 4 | Optional post-pilot survey |
| `would_recommend` | % would recommend to friends | ≥ 70% | Optional survey |

---

## 4. System and Technical Metrics

### 4.1 Performance Metrics
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `api_response_time_avg` | Average API response time | ≤ 500ms (95th percentile) | Backend timing / TanStack Query |
| `api_error_rate` | API error rate (4xx + 5xx) | ≤ 5% | API gateway / error logs |
| `database_query_time_avg` | Average PostgreSQL query time | ≤ 100ms | pg_stat_statements |
| `concurrent_users_supported` | Max concurrent users without degradation | ≥ 20 | Load observation |
| `uptime` | System uptime during pilot | ≥ 99% | Health endpoint: `GET /health` |

### 4.2 Concurrency and Data Integrity
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `over_subscription_incidents` | Instances where portions_reserved > portions_total | 0 (0%) | Order service: invariant check |
| `duplicate_order_incidents` | Duplicate orders via idempotency key | 0 (0%) | API: 409 Conflict on duplicate |
| `cluster_duplicate_members` | Duplicate ClusterMember records | 0 (0%) | DB constraint + `.with_for_update()` |
| `invalid_status_transitions` | Orders in invalid status state | 0 (0%) | order_events validation |
| `jwt_verification_failures` | Failed JWT verification attempts | ≤ 1% | Auth middleware: 401 responses |

### 4.3 Error and Exception Metrics
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `ai_fallback_usage` | % craving parses that use fallback parser | ≤ 10% | `fallback_used` flag in parser |
| `ai_error_rate` | AI provider errors (timeout, etc.) | ≤ 5% | Observability: `app/ai/observability.py` |
| `network_error_rate` | Frontend network errors | ≤ 2% | API client: caught fetch errors |
| `token_refresh_failures` | Token refresh failures E2E | ≤ 1% | Auth flow: `/auth/refresh` |
| `unhandled_exception_rate` | Unhandled exceptions in backend | 0 (0%) | Error tracking / logs |

---

## 5. Complaint and Cancellation Metrics

### 5.1 Complaint Metrics
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `complaint_total` | Total complaints filed | ≤ 5 over pilot period | API: `POST /api/v1/complaints/` |
| `complaint_per_100_orders` | Complaints per 100 orders | ≤ 5 per 100 | Calculated |
| `complaint_by_type` | Breakdown by complaint_type distribution | See types: FOOD_QUALITY, ALLERGEN, etc. | Complaints: `complaint_type` |
| `complaint_by_severity` | Breakdown by severity distribution | Mostly 1-2 (mild) | Complaints: `severity` |
| `complaint_resolution_rate` | Complaints resolved / total filed | ≥ 80% | Complaints: `status = RESOLVED` |
| `complaint_resolution_time_avg` | Average time to resolve complaint | ≤ 24 hours | `creation_time` → `resolution_time` |
| `complaint_recurrence_rate` | % complaints that are recurring (same seller) | ≤ 20% | Correlation: `order_id`, `seller_id` |

### 5.2 Cancellation Metrics (Detailed)
| Metric | Definition | Target (Pilot) | Data Source |
|--------|------------|----------------|-------------|
| `cancellation_reason_analysis` | Breakdown by reason (food quality, change of mind, etc.) | Distribution map | Customer notes / complaint field |
| `cancellation_timing` | Most common cancellation status (RESERVED, CONFIRMED, PREPARING) | Distribution | order_events: status at cancellation |
| `portion_return_rate` | Portions returned to offer after cancellation | 100% (invariants) | Order service: `offer.portions_reserved` decremented |
| `cluster_reservation_return` | Cluster confirmed_reservations correctly decremented | 100% (invariant) | Clustering service: `remove_from_cluster()` |

---

## 6. Pilot Success Criteria Thresholds

### 6.1 Minimum Viable Pilot (can terminate early if met)
All of the following must be met:
- [ ] ≥ 5 unique customers participate
- [ ] ≥ 2 sellers actively offering dishes
- [ ] ≥ 10 cravings submitted
- [ ] ≥ 8 clusters formed
- [ ] ≥ 12 orders created
- [ ] ≥ 8 orders fulfilled (67%+ fulfilment rate)
- [ ] 0 over-subscription incidents (concurrency safety)
- [ ] 0 duplicate order incidents (idempotency)
- [ ] ≤ 30% cancellation rate
- [ ] ≤ 5 complaints (any type)
- [ ] 100% food-safety document compliance (FSSAI + hygiene)

### 6.2 Promising Pilot (progression to production likely)
All minimum viable criteria PLUS:
- [ ] ≥ 70% fulfilment rate
- [ ] ≥ 50% offer acceptance rate
- [ ] ≥ 60% customer repeat usage
- [ ] ≤ 10% cancellation rate
- [ ] NPS score ≥ 30 (if surveyed)
- [ ] Seller capacity utilization 30-70%
- [ ] 100% allergen information complete
- [ ] AI fallback usage ≤ 10%

### 6.3 Production-Ready Pilot (can transition to production)
All promising criteria PLUS:
- [ ] ≥ 80% fulfilment rate
- [ ] ≥ 60% offer acceptance rate
- [ ] ≥ 70% customer repeat usage
- [ ] ≤ 15% cancellation rate
- [ ] NPS score ≥ 40 (if surveyed)
- [ ] Seller capacity utilization 40-80% (scaled)
- [ ] 100% allergen and food-safety compliance
- [ ] AI fallback usage ≤ 5%
- [ ] System uptime ≥ 99.5%
- [ ] No security incidents or data corruption

---

## 7. Metrics Collection Implementation

### 7.1 Event Tracking Code Locations
| Event | Backend Endpoint | Frontend Hook | Store Action |
|-------|------------------|---------------|--------------|
| `craving_submission` | `POST /api/v1/cravings/` | `useGharSeStore.commitCraving()` | `set({ cravings: [craving, ...] })` |
| `craving_matching` | `DemandClusteringService.create_cluster()` | Automatic via commitCraving | `set({ circles: [circle, ...] })` |
| `offer_creation` | `POST /api/v1/offers/` | `useGharSeStore.addOffer()` | `set({ offers: [offer, ...] })` |
| `reservation` | `POST /api/v1/orders/` | `useGharSeStore.placeOrder()` | `set({ orders: [order, ...] })` |
| `cancellation` | `POST /orders/{id}/cancel` or `PATCH /orders/{id}/status CANCELLED` | `useGharSeStore.cancelOrder()` | `set({ orders: [...] })` |
| `fulfilment` | `PATCH /orders/{id}/status FULFILLED` | `useGharSeStore.updateOrderStatus()` | `set({ orders: [...] })` |
| `complaint_submitted` | `POST /api/v1/complaints/` | Complaint form submit | Store: `notifications` |
| `complaint_resolved` | `Admin: PATCH /complaints/{id}` | Admin dashboard | Store: `notifications` |

### 7.2 Data Storage
- **PostgreSQL tables**: `orders`, `order_events`, `complaints`, `clusters`, `cluster_members`, `offers`, `users`
- **Zustand store**: Temporary client-side tracking (reset on session end)
- **Analytics database**: Consider separate analytics DB for pilot metrics (not live marketplace DB)
- **Retention**: Pilot metrics retained 90 days post-pilot, then archived

### 7.3 Privacy Protection
- **Anonymous correlation**: Customer/seller IDs used only for metric calculation, not displayed raw
- **No sensitive data in logs**: Phone numbers, exact addresses, payment data not included in metric outputs
- **Aggregation only**: All pilot metrics reported as aggregates, not individual user data
- **Opt-out**: Pilot participants can request their data removal at any time

### 7.3 Weekly Metrics Report Template
```
WEEKLY PILOT METRICS REPORT
Week X (YYYY-MM-DD to YYYY-MM-DD)

1. Cravings: X total (Y/day average)
   - Hinglish: Z% (W total)
   - Unique dishes: A

2. Clusters: B total formed
   - Diet compatible: C%
   - Geographic: D%

3. Offers: C total created
   - Acceptances: D (E% acceptance rate)
   - Per seller: Seller1: F, Seller2: G

4. Orders: H total created
   - Fulfilled: I (J% rate)
   - Cancelled: K (L% rate)
     - Customer: M%
     - Seller: N%

5. Sellers: P total active
   - Capacity utilization: Q%
   - Offers created: R per seller
   - Cancellations: S per seller

6. Customers: T total unique
   - Repeat usage: U% (V total)
   - Dishes tried: W

7. Complaints: F total
   - Resolved: G (H% rate)
   - By type: I breakdown
   - By severity: J breakdown

8. System: uptime K%
   - API avg response: Lms
   - AI fallback: X% usage

9. Key incidents: [none / describe]
10. Next week focus: [areas for improvement]
```

---

## 8. Metrics Dashboard (Technical Implementation)

### 8.1 Backend Metrics Endpoints (proposed, may add post-pilot)
```
GET /api/v1/metrics/pilot - Pilot metrics summary (requires admin)
GET /api/v1/metrics/orders - Order metrics (requires verified_seller)
GET /api/v1/metrics/complaints - Complaint metrics (requires admin)
GET /api/v1/metrics/seller/{id} - Seller-specific metrics
```

### 8.2 Frontend Metrics Display
- Pilot dashboard page showing real-time metrics
- Export to CSV/PDF for weekly reports
- Real-time updates via TanStack Query refetch
- Historical trends (week-over-week)

### 8.3 Third-Party Analytics (post-pilot consideration)
- Plausible or Google Analytics (anonymized, privacy-friendly)
- Mixpanel or Amplitude for event tracking (with consent)
- Custom dashboard continued for pilot simplicity

---

## 9. Reporting Schedule

| Frequency | Recipient | Content |
|-----------|-----------|---------|
| Daily | Ops team | Key metrics, incidents, notable events |
| Weekly | Pilot governance | Full metrics report, trends, recommendations |
| End of pilot | All stakeholders | Comprehensive report, success analysis, production case |
| As needed | Team leads | Incident reports, exceptional metrics |

---

## 10. Metrics Review and Adjustment

- **Weekly review**: Metrics committee reviews thresholds; adjusts targets based on pilot week 1-2 observations
- **Mid-pilot adjustment**: If metrics consistently below threshold, investigate root causes and adjust 
  pilot configuration (seller numbers, customer limits, dish variety)
- **Final review**: After pilot, metrics determine progression path (terminate, iterate, or produce)
- **Baseline establishment**: Week 1 metrics serve as baseline; weeks 2-4 compared against baseline

---

## Summary Table: All Pilot Metrics

| Category | Metric | Target | Category |
|----------|--------|--------|----------|
| **Craving** | submission_total | ≥ 20 | Input |
| | submission_hinglish_% | ≥ 30% | Input |
| | cluster_formation_total | ≥ 8 | Process |
| | cluster_formation_rate | ≥ 70% | Process |
| **Offer** | offer_creation_total | ≥ 10 | Process |
| | offer_acceptance_rate | ≥ 50% | Process |
| | offer_acceptance_total | ≥ 15 | Output |
| **Order** | reservation_total | ≥ 15 | Output |
| | fulfilment_rate | ≥ 70% | Quality |
| | cancellation_rate | ≤ 30% | Quality |
| | over_subscription_incidents | 0 | Safety |
| **Seller** | capacity_utilization | 30-70% | Efficiency |
| | fssai_valid_% | 100% | Compliance |
| | cancellation_rate | ≤ 15% | Quality |
| **Customer** | repeat_usage_% | ≥ 60% | Engagement |
| | nps_score | ≥ 30 | Satisfaction |
| | dishes_tried_total | ≥ 8 | Exploration |
| **System** | uptime | ≥ 99% | Reliability |
| | api_error_rate | ≤ 5% | Reliability |
| | over_subscription_incidents | 0 | Safety |
| | ai_fallback_usage | ≤ 10% | Quality |