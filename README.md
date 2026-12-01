# GharSe — From Craving to Cooking

A working front-end prototype for a **demand-first home-food marketplace**. Customers post what they crave; nearby home chefs see the demand, publish an offer or food drop, and cook only after neighbours reserve a portion.

Built with **React + TypeScript + Vite + Tailwind CSS**, with Framer Motion, React Router, Recharts, Zustand and local mock data.

> **Demo build.** Nothing is charged, no order reaches a real kitchen, no delivery partner is connected, and no external integration is live. Every simulated surface is labelled in the UI.

---

## Quick start

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

```bash
npm run build     # type-check + production build
npm run preview   # preview the production build
npm run lint      # oxlint
```

Tested with Node 22+ and npm 10+. The project uses `BrowserRouter`, so a static host needs an SPA rewrite of all routes to `index.html`.

---

## The two apps

| App | Entry | Shape |
| --- | --- | --- |
| Customer app | `/customer` | Mobile-first shell (max 480 px) with fixed bottom navigation |
| Seller Studio | `/seller` | Desktop-first sidebar workspace, responsive drawer on mobile |

Use the landing page at `/` to enter either side. Both sides read and write the **same Zustand store**, so a reservation placed as a customer appears immediately in Seller Studio.

### Customer routes

| Route | Purpose |
| --- | --- |
| `/customer` | Home: craving prompt, demand circles, food drops, chef offers, reorder |
| `/customer/crave` | Free-text craving studio with example prompts |
| `/customer/crave/review` | Editable AI-extracted craving brief |
| `/customer/circles` | Demand circles, interest vs confirmed reservations, join flow |
| `/customer/chefs` | Offer / food-drop / kitchen discovery, search, filters, chef profiles |
| `/customer/checkout?offer=…` | Reservation review, address, fulfilment, quantity, notes |
| `/customer/orders` | In-progress, past and all reservations |
| `/customer/orders/:id` | Order detail, timeline, simulated tracking, chat, help, cancel, reorder |
| `/customer/profile` | Taste memory, addresses, favourites, integrations, help, demo reset |
| `/seller` | Seller dashboard (see below) |
| `/seller/cravings` | Nearby demand circles and linked offer drafting |
| `/seller/offers/new` | Publish an offer (prefills from `?circle=` or `?dish=`) |
| `/seller/batches` | Suggested batch quantities, shopping list, prep checklist |
| `/seller/orders` | Kitchen order queue and status actions |
| `/seller/food-drops` | Time-boxed drops: create, pause, go live, inspect |
| `/seller/menu` | Standing menu: add, edit, pause, offer links |
| `/seller/analytics` | Revenue, demand, dish mix, funnel, export |
| `/seller/payouts` | Simulated settlement ledger and payout detail |
| `/seller/settings` | Kitchen profile, notifications, integrations, export, reset |

A styled 404 page catches unknown URLs.

---

## What works

### Customer journey

- **Craving capture** in plain language, e.g. “Homemade rajma chawal for lunch tomorrow under ₹120, less spicy”.
- **Rule-based extraction** of dish, cuisine, style, day, meal time, budget, quantity, area and confidence. Every field is editable before submitting; the AI panel is explicitly labelled a rule-based demo.
- **Demand circles** with honest counts: *estimated requests* are expressions of interest, *confirmed reservations* are portions. A new craving joins a matching circle or opens a new one.
- **Chef discovery** across 7 kitchens and 12 seeded offers, with cuisine/meal filters, food-drop view, regional view, text search, sorting, favourites and illustrated chef profiles.
- **Reservation checkout** with quantity, delivery/pickup, saved or new address, chef note, fee breakdown (fees waived), sold-out handling and a clear “no payment is charged” notice.
- **Shared-state reservation**: placing an order decrements the offer's portions, increments the circle's confirmed reservations, updates the batch suggestion and notifies the seller.
- **Order tracking** fed by the same store the seller writes to: timeline, simulated rider tracking, chef chat sheet, help sheet, customer-side demo status advance, cancel (returns the portion) and reorder.
- **Profile**: edit details, taste memory (spice, cuisines, allergies, notes), add/remove/default addresses, favourite kitchens and dishes, integrations disclosure, help, reset and a link to Seller Studio.
- **Notifications** with unread badge, read state and “mark all as read”.

### Seller Studio

- **Dashboard**: confirmed orders, this week's earnings, active batches, rating; live demo orders layered on the seeded baseline; demand circles; order queue; next batch recommendation; quick actions.
- **Cravings**: demand circles sorted by interest, day/meal filters, signal details, and one-click “Draft an offer” linked to the circle.
- **New offer**: dish, cuisine, description, price, portions, day, hand-off window, fulfilment, ingredients, allergens, photo choice, live customer preview and estimated economics. Validation and publishing push the offer straight into the customer app.
- **Batch planner**: reservations vs suggested cook quantity, quantity stepper, confirm batch, shopping-list CSV, copyable prep checklist, and readiness actions.
- **Orders**: status tabs, accept → mark ready → send for delivery → mark collected/delivered, cancellations, CSV export, and status changes reflected on the customer's order page.
- **Food drops**: create a time-boxed drop, pause/go live, inspect claims and prep window, preview in the customer app.
- **Menu**: add and edit dishes, toggle availability, set portions/price/recurring schedule/ingredients/allergens, and create a linked offer from any dish.
- **Analytics**: 7/30/90-day controls, revenue/orders chart, demand and dish popularity, funnel, complaints, and report CSV export.
- **Payouts**: next payout, lifetime net, fees, simulated weekly ledger, payout detail sheet, statement CSV, and an explicit “payouts are simulated” response to the request button.
- **Settings**: edit kitchen/owner/story/area/cuisines/lead time/capacity/radius, pause orders, notification switches, integration status list, export local demo JSON, and reset everything.

### Cross-cutting

- Shared Zustand store with **localStorage persistence** (`gharse-demo-v1`).
- **Demo reset** from either Customer Profile or Seller Settings.
- Toasts, modals, validation, empty states, loading states and a branded 404.
- Warm cream, coral, mango, sage, berry and forest palette; DM Serif Display + DM Sans + Caveat; original hand-drawn SVG doodles and chef avatars.
- Responsive layouts: customer app at phone width on desktop (with decorative side notes) and full-width on mobile; seller sidebar collapses to a drawer.
- Motion via Framer Motion, charts via Recharts, icons via Lucide.

---

## Mocked integrations and honest labels

All adapters live in `src/services/integrations/index.ts`. None are connected.

| Surface | Status | What actually happens |
| --- | --- | --- |
| AI craving extraction | **Rule-based mock** | Deterministic local parser in `src/services/ai/extractCraving.ts`; no model or API call |
| Delivery / ETA / tracking | **Simulated** | Rider name, ETA and status are local copy; tracking is driven by Seller Studio updates |
| Neighbourhood location | **Simulated** | Four hard-coded areas; no GPS permission is requested |
| Payments | **Not connected** | Checkout never captures a card or charges money; totals are illustrative |
| Order status sync | **Local state** | The Zustand store is the only source of truth |
| Swiggy MCP | **Not connected** | Labelled as a future integration; no tool is called and no capability is claimed live |
| Payouts / bank account | **Simulated** | Ledger and masked account are demo data; no transfer occurs |
| Notifications | **In-app only** | No email, SMS or push provider |
| Accounts / auth | **Not implemented** | One demo customer (Ananya) and one demo kitchen (Maa's Rasoi) |

Seeded seller metrics (24 confirmed orders, ₹2,640 weekly earnings, 3 active batches, 4.8 rating) are a static baseline; new demo reservations are added on top and labelled as live demo orders.

---

## Data, persistence and reset

- Seed data lives in `src/data/` (chefs, offers, circles, orders, menu, drops, batches, analytics).
- The store is `src/store/useGharSeStore.ts`.
- Persisted key: `gharse-demo-v1`. Clearing site data also resets the demo.
- Reset from **Customer → Profile → Reset demo data** or **Seller Studio → Settings → Reset everything**.
- Seed orders use non-live sources for history; orders placed in the app are marked `source: 'live'` so metrics can distinguish them.

---

## Project structure

```text
src/
  app/            Router, app shell, scroll restore
  assets/food/    Optimised local food photography
  components/     Customer, seller and shared UI primitives
  data/           Mock chefs, offers, circles, orders, menu, drops, analytics
  layouts/        Customer mobile shell, Seller Studio shell
  pages/          Landing, customer pages, seller pages, 404
  services/       AI extraction, circle matching, batch forecast, integrations
  store/          Zustand store + toast store
  types/          Domain types
  utils/          Formatting, CSV, order-status helpers
public/fonts/     Self-hosted DM Serif Display, DM Sans, Caveat
```

---

## Limitations

- **No backend.** State is per-browser via localStorage; two browsers do not share data, and there is no real-time sync.
- **Single demo identity.** There is no sign-up, authentication, multi-tenant seller onboarding or role enforcement.
- **Rule-based AI only.** The extractor recognises a limited dish/cuisine vocabulary and falls back to sensible defaults; it is not a language model.
- **Static historical analytics.** Charts, complaints and payout history are seeded mock series, not computed from a database.
- **Tracking is simulated.** “Rider” events are labels written by local status changes; no courier or Swiggy API is used.
- **No money movement.** No payment gateway, refunds, taxes, invoices or KYC.
- **Static geography.** Areas and distances are demo values; no maps or geolocation.
- **Images are representative.** Food photography is licensed stock from Wikimedia Commons (see `CREDITS.md`), not photography of the seeded kitchens' dishes.
- **Accessibility is partial.** Modals close on Escape and controls are labelled, but focus trapping/restoration and a full keyboard/screen-reader audit are not complete. Some editorial micro-labels are intentionally small (8–9 px).
- **No automated test suite is committed.** The customer and seller journeys were verified end-to-end with headless Chrome during development; add Playwright/Vitest before production.
- **Bundle size.** The single production JS chunk is ~1.4 MB (≈390 kB gzipped) because Recharts and the full app ship together; route-level code splitting is a sensible next step.

---

## Credits

Food photography, fonts and licenses are listed in [`CREDITS.md`](./CREDITS.md). Illustrations and chef avatars are original SVGs made for this prototype.
# gharSe
