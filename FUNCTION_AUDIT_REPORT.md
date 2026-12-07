# Function Audit Report - ghar_se

## Overview
This report provides a detailed audit of all functions found in the codebase, organized by category (Backend Python, Frontend TypeScript/React). The audit includes function signatures, locations, and key observations.

---

## BACKEND FUNCTIONS (Python)

### API Endpoints (`backend/app/api/v1/`)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `create_food_drop` | `backend/app/api/v1/food_drops.py` | `async def create_food_drop(db, seller_id, request)` | Creates a new food drop offer |
| `list_food_drops` | `backend/app/api/v1/food_drops.py` | `async def list_food_drops(db, seller_id)` | Lists food drops for a seller |
| `get_food_drop` | `backend/app/api/v1/food_drops.py` | `async def get_food_drop(db, food_drop_id)` | Gets a specific food drop |
| `update_food_drop` | `backend/app/api/v1/food_drops.py` | `async def update_food_drop(db, food_drop_id, request)` | Updates a food drop |
| `toggle_food_drop` | `backend/app/api/v1/food_drops.py` | `async def toggle_food_drop(db, food_drop_id)` | Toggles food drop active status |
| `list_active_food_drops` | `backend/app/api/v1/food_drops.py` | `async def list_active_food_drops(db, seller_id)` | Lists active food drops |
| `parse_craving_endpoint` | `backend/app/api/v1/cravings.py` | `async def parse_craving_endpoint(request)` | Parses craving text from API |
| `create_craving` | `backend/app/api/v1/cravings.py` | `async def create_craving(db, request)` | Creates a new craving |
| `list_my_cravings` | `backend/app/api/v1/cravings.py` | `async def list_my_cravings(db, customer_id)` | Lists customer's cravings |
| `get_trending_cravings` | `backend/app/api/v1/cravings.py` | `async def get_trending_cravings(db)` | Gets trending cravings |
| `get_craving` | `backend/app/api/v1/cravings.py` | `async def get_craving(db, craving_id)` | Gets a specific craving |
| `update_craving` | `backend/app/api/v1/cravings.py` | `async def update_craving(db, craving_id, request)` | Updates a craving |
| `cancel_craving` | `backend/app/api/v1/cravings.py` | `async def cancel_craving(db, craving_id)` | Cancels a craving |
| `list_customers` | `backend/app/api/v1/customers.py` | `async def list_customers(db)` | Lists all customers |
| `get_customer` | `backend/app/api/v1/customers.py` | `async def get_customer(db, customer_id)` | Gets a specific customer |
| `submit_offer` | `backend/app/api/v1/offers.py` | `async def submit_offer(db, seller_id, request)` | Submits a new offer |
| `list_offers` | `backend/app/api/v1/offers.py` | `async def list_offers(db, customer_id)` | Lists offers |
| `get_offer` | `backend/app/api/v1/offers.py` | `async def get_offer(db, offer_id)` | Gets a specific offer |
| `list_my_offers` | `backend/app/api/v1/offers.py` | `async def list_my_offers(db, seller_id)` | Lists seller's offers |
| `update_offer` | `backend/app/api/v1/offers.py` | `async def update_offer(db, offer_id, request)` | Updates an offer |
| `withdraw_offer` | `backend/app/api/v1/offers.py` | `async def withdraw_offer(db, offer_id)` | Withdraws an offer |
| `update_offer_capacity` | `backend/app/api/v1/offers.py` | `async def update_offer_capacity(db, offer_id, request)` | Updates offer capacity |
| `update_offer_status` | `backend/app/api/v1/offers.py` | `async def update_offer_status(db, offer_id, request)` | Updates offer status |
| `create_listing` | `backend/app/api/v1/listings.py` | `async def create_listing(db, seller_id, request)` | Creates a new listing |
| `list_listings` | `backend/app/api/v1/listings.py` | `async def list_listings(db, seller_id)` | Lists seller's listings |
| `get_listing` | `backend/app/api/v1/listings.py` | `async def get_listing(db, listing_id)` | Gets a specific listing |
| `update_listing` | `backend/app/api/v1/listings.py` | `async def update_listing(db, listing_id, request)` | Updates a listing |
| `delete_listing` | `backend/app/api/v1/listings.py` | `async def delete_listing(db, listing_id)` | Deletes a listing |
| `create_review` | `backend/app/api/v1/reviews.py` | `async def create_review(db, request)` | Creates a review |
| `get_seller_reviews` | `backend/app/api/v1/reviews.py` | `async def get_seller_reviews(db, seller_id)` | Gets seller reviews |
| `create_order` | `backend/app/api/v1/orders.py` | `async def create_order(db, customer_id, request)` | Creates a new order |
| `list_my_orders` | `backend/app/api/v1/orders.py` | `async def list_my_orders(db, customer_id)` | Lists customer's orders |
| `get_order` | `backend/app/api/v1/orders.py` | `async def get_order(db, order_id)` | Gets a specific order |
| `cancel_order` | `backend/app/api/v1/orders.py` | `async def cancel_order(db, order_id)` | Cancels an order |
| `simulate_checkout` | `backend/app/api/v1/orders.py` | `async def simulate_checkout(db, order_id)` | Simulates checkout |
| `list_seller_orders` | `backend/app/api/v1/orders.py` | `async def list_seller_orders(db, seller_id)` | Lists seller's orders |
| `update_order_status` | `backend/app/api/v1/orders.py` | `async def update_order_status(db, order_id, status)` | Updates order status |
| `list_clusters` | `backend/app/api/v1/clusters.py` | `async def list_clusters(db)` | Lists clusters |
| `join_cluster` | `backend/app/api/v1/clusters.py` | `async def join_cluster(db, cluster_id, customer_id)` | Joins a cluster |
| `leave_cluster` | `backend/app/api/v1/clusters.py` | `async def leave_cluster(db, cluster_id, customer_id)` | Leaves a cluster |
| `get_cluster_detail` | `backend/app/api/v1/clusters.py` | `async def get_cluster_detail(db, cluster_id)` | Gets cluster details |
| `get_cluster_offers` | `backend/app/api/v1/clusters.py` | `async def get_cluster_offers(db, cluster_id)` | Gets cluster offers |
| `get_seller_demand` | `backend/app/api/v1/clusters.py` | `async def get_seller_demand(db, seller_id)` | Gets seller demand |
| `get_current_user_profile` | `backend/app/api/v1/users.py` | `async def get_current_user_profile(db)` | Gets current user profile |
| `update_profile` | `backend/app/api/v1/users.py` | `async def update_profile(db, customer_id, request)` | Updates user profile |
| `list_addresses` | `backend/app/api/v1/users.py` | `async def list_addresses(db, customer_id)` | Lists customer addresses |
| `add_address` | `backend/app/api/v1/users.py` | `async def add_address(db, customer_id, request)` | Adds a new address |
| `update_address` | `backend/app/api/v1/users.py` | `async def update_address(db, address_id, request)` | Updates an address |
| `delete_address` | `backend/app/api/v1/users.py` | `async def delete_address(db, address_id)` | Deletes an address |
| `get_taste_memory` | `backend/app/api/v1/users.py` | `async def get_taste_memory(db, customer_id)` | Gets taste memory |
| `update_taste_memory` | `backend/app/api/v1/users.py` | `async def update_taste_memory(db, customer_id, request)` | Updates taste memory |
| `list_areas` | `backend/app/api/v1/users.py` | `async def list_areas(db, customer_id)` | Lists areas |
| `get_customer_profile` | `backend/app/api/v1/users.py` | `async def get_customer_profile(db, customer_id)` | Gets customer profile |

### Core Services

| Function | File | Signature | Purpose |
|---|---|---|---|
| `init_database` | `backend/run_backend.py` | `async def init_database()` | Initializes the database |
| `main` | `backend/run_backend.py` | `def main()` | Main entry point |
| `lifespan` | `backend/app/main.py` | `async def lifespan(app: FastAPI)` | FastAPI lifespan handler |
| `health_check` | `backend/app/main.py` | `async def health_check()` | Health check endpoint |
| `root` | `backend/app/main.py` | `async def root()` | Root endpoint |
| `get_dashboard_metrics` | `backend/app/services/admin_service.py` | `async def get_dashboard_metrics(db)` | Gets dashboard metrics |
| `approve_seller` | `backend/app/services/admin_service.py` | `async def approve_seller(db, seller_id)` | Approves a seller |
| `reject_seller` | `backend/app/services/admin_service.py` | `async def reject_seller(db, seller_id)` | Rejects a seller |
| `suspend_seller` | `backend/app/services/admin_service.py` | `async def suspend_seller(db, seller_id)` | Suspends a seller |
| `reinstate_seller` | `backend/app/services/admin_service.py` | `async def reinstate_seller(db, seller_id)` | reinstates a seller |
| `resolve_complaint` | `backend/app/services/admin_service.py` | `async def resolve_complaint(db, complaint_id, status, resolution, admin_id)` | Resolves a complaint |
| `register_seller` | `backend/app/services/seller_service.py` | `async def register_seller(db, request)` | Registers a new seller |
| `get_seller_profile` | `backend/app/services/seller_service.py` | `async def get_seller_profile(db, seller_id)` | Gets seller profile |
| `get_seller_by_user_id` | `backend/app/services/seller_service.py` | `async def get_seller_by_user_id(db, user_id)` | Gets seller by user ID |
| `update_seller_profile` | `backend/app/services/seller_service.py` | `async def update_seller_profile(db, seller_id, request)` | Updates seller profile |
| `upload_seller_document` | `backend/app/services/seller_service.py` | `async def upload_seller_document(db, seller_id, document)` | Uploads seller document |
| `get_seller_documents` | `backend/app/services/seller_service.py` | `async def get_seller_documents(db, seller_id)` | Gets seller documents |
| `parse_craving_text` | `backend/app/services/craving_service.py` | `async def parse_craving_text(raw_text, timezone)` | Parses craving text |
| `create_craving_from_parsed` | `backend/app/services/craving_service.py` | `async def create_craving_from_parsed(db, customer_id, request)` | Creates craving from parsed text |
| `find_matching_clusters_for_seller` | `backend/app/services/matching_service.py` | `async def find_matching_clusters_for_seller(db, seller)` | Finds matching clusters for seller |
| `calculate_forecast` | `backend/app/services/forecast_service.py` | `async def calculate_forecast(db, offer_id)` | Calculates forecast |
| `recalculate_forecast` | `backend/app/services/forecast_service.py` | `async def recalculate_forecast(db, offer_id)` | Recalculates forecast |
| `get_current_user_token` | `backend/app/core/dependencies.py` | `async def get_current_user_token()` | Gets current user token |
| `get_current_user` | `backend/app/core/dependencies.py` | `async def get_current_user()` | Gets current user |
| `get_optional_user` | `backend/app/core/dependencies.py` | `async def get_optional_user()` | Gets optional user |
| `require_customer` | `backend/app/core/dependencies.py` | `def require_customer(user)` | Requires customer role |
| `require_seller` | `backend/app/core/dependencies.py` | `def require_seller(user)` | Requires seller role |
| `require_verified_seller` | `backend/app/core/dependencies.py` | `async def require_verified_seller()` | Requires verified seller |
| `require_admin` | `backend/app/core/dependencies.py` | `def require_admin(user)` | Requires admin role |
| `get_db` | `backend/app/database/session.py` | `async def get_db()` | Gets DB session |
| `get_db_context` | `backend/app/database/session.py` | `async def get_db_context()` | Gets DB context manager |
| `init_db` | `backend/app/database/session.py` | `async def init_db()` | Initializes DB |
| `close_db` | `backend/app/database/session.py` | `async def close_db()` | Closes DB |
| `run_seed` | `backend/app/seed/seed.py` | `async def run_seed()` | Runs database seeding |
| `seed_areas` | `backend/app/seed/seed.py` | `async def seed_areas(db)` | Seeds areas |
| `seed_dishes` | `backend/app/seed/seed.py` | `async def seed_dishes(db)` | Seeds dishes |
| `seed_users` | `backend/app/seed/seed.py` | `async def seed_users(db)` | Seeds users |
| `seed_sellers` | `backend/app/seed/seed.py` | `async def seed_sellers(db)` | Seeds sellers |
| `seed_clusters_and_cravings` | `backend/app/seed/seed.py` | `async def seed_clusters_and_cravings(db)` | Seeds clusters and cravings |
| `seed_offers` | `backend/app/seed/seed.py` | `async def seed_offers(db)` | Seeds offers |
| `seed_orders` | `backend/app/seed/seed.py` | `async def seed_orders(db)` | Seeds orders |
| `calculate_forecast` (batch_forecaster) | `backend/app/ai/batch_forecaster.py` | `async def calculate_forecast(db, offer_id)` | Calculates batch forecast |
| `recalculate_forecast` (batch_forecaster) | `backend/app/ai/batch_forecaster.py` | `async def recalculate_forecast(db, offer_id)` | Recalculates batch forecast |
| `create_or_update_forecast` | `backend/app/ai/batch_forecaster.py` | `async def create_or_update_forecast(db, offer_id)` | Creates/updates forecast |
| `find_semantic_matches` | `backend/app/ai/semantic_matcher.py` | `async def find_semantic_matches(db, embedding)` | Finds semantic matches |
| `recommend_chefs_for_cluster` | `backend/app/ai/chef_recommender.py` | `async def recommend_chefs_for_cluster(db, cluster)` | Recommends chefs for cluster |
| `parse_craving` | `backend/app/ai/parser.py` | `async def parse_craving(text, timezone)` | Parses craving text |
| `generate_craving_embedding` | `backend/app/ai/embeddings.py` | `async def generate_craving_embedding(dish, cuisine, style)` | Generates craving embedding |
| `generate_craving_embeddings_batch` | `backend/app/ai/embeddings.py` | `async def generate_craving_embeddings_batch(texts)` | Generates batch embeddings |
| `get_embedding_service` | `backend/app/ai/embeddings.py` | `def get_embedding_service()` | Gets embedding service instance |

### Database & Models

| Function | File | Signature | Purpose |
|---|---|---|---|
| `run_migrations_offline` | `backend/alembic/env.py` | `def run_migrations_offline()` | Runs migrations offline |
| `do_run_migrations` | `backend/alembic/env.py` | `def do_run_migrations(connection)` | Runs migrations |
| `run_migrations_online` | `backend/alembic/env.py` | `def run_migrations_online()` | Runs migrations online |
| `upgrade` | `backend/alembic/versions/001_initial_schema.py` | `def upgrade()` | DB upgrade |
| `downgrade` | `backend/alembic/versions/001_initial_schema.py` | `def downgrade()` | DB downgrade |
| `is_deleted` | `backend/app/database/base.py` | `def is_deleted(self)` | Checks if model is deleted |
| `get_db` (pytest) | `backend/tests/conftest.py` | `async def get_db()` | Pytest DB fixture |
| `test_engine` | `backend/tests/conftest.py` | `async def test_engine()` | Test engine fixture |
| `db_session` | `backend/tests/conftest.py` | `async def db_session(test_engine)` | DB session fixture |
| `client` | `backend/tests/conftest.py` | `async def client(db_session)` | Test client fixture |

### Exceptions & Error Handling

| Function | File | Signature | Purpose |
|---|---|---|---|
| `AppException` (class) | `backend/app/core/exceptions.py` | `__init__(self, message, details)` | Custom exception class |
| `InsufficientPermissions` (class) | `backend/app/core/exceptions.py` | `__init__(self, message, details)` | Permission exception |
| `ResourceNotFound` (class) | `backend/app/core/exceptions.py` | `__init__(self, resource, identifier)` | Resource not found exception |
| `RateLimitExceeded` (class) | `backend/app/core/exceptions.py` | `__init__(self, message)` | Rate limit exception |
| `ValidationError` (class) | `backend/app/core/exceptions.py` | `__init__(self, message, details)` | Validation error |
| `app_exception_handler` | `backend/app/core/exceptions.py` | `async def app_exception_handler(request, exc)` | App exception handler |
| `validation_exception_handler` | `backend/app/core/exceptions.py` | `async def validation_exception_handler(request, exc)` | Validation exception handler |
| `http_exception_handler` | `backend/app/core/exceptions.py` | `async def http_exception_handler(request, exc)` | HTTP exception handler |
| `generic_exception_handler` | `backend/app/core/exceptions.py` | `async def generic_exception_handler(request, exc)` | Generic exception handler |
| `register_exception_handlers` | `backend/app/core/exceptions.py` | `def register_exception_handlers(app)` | Registers exception handlers |

---

## FRONTEND FUNCTIONS (TypeScript/React)

### Layouts

| Function | File | Signature | Purpose |
|---|---|---|---|
| `App` | `src/app/App.tsx` | `export function App()` | Root App component |
| `RootShell` | `src/app/RootShell.tsx` | `export function RootShell()` | Root shell component |
| `CustomerLayout` | `src/layouts/CustomerLayout.tsx` | `export function CustomerLayout()` | Customer layout |
| `SellerLayout` | `src/layouts/SellerLayout.tsx` | `export function SellerLayout()` | Seller layout |
| `LandingPage` | `src/pages/LandingPage.tsx` | `export function LandingPage()` | Landing page |

### Pages (Customer)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `CustomerHomePage` | `src/pages/customer/CustomerHomePage.tsx` | `export function CustomerHomePage()` | Customer home page |
| `ChefsPage` | `src/pages/customer/ChefsPage.tsx` | `export function ChefsPage()` | Chefs page |
| `CirclesPage` | `src/pages/customer/CirclesPage.tsx` | `export function CirclesPage()` | Circles page |
| `CravePage` | `src/pages/customer/CravePage.tsx` | `export function CravePage()` | Crave page |
| `OrdersPage` | `src/pages/customer/OrdersPage.tsx` | `export function OrdersPage()` | Orders page |
| `OrderDetailPage` | `src/pages/customer/OrderDetailPage.tsx` | `export function OrderDetailPage()` | Order detail page |
| `ProfilePage` | `src/pages/customer/ProfilePage.tsx` | `export function ProfilePage()` | Profile page |
| `ReviewPage` | `src/pages/customer/ReviewPage.tsx` | `export function ReviewPage()` | Review page |
| `NotFoundPage` | `src/pages/NotFoundPage.tsx` | `export function NotFoundPage()` | 404 page |
| `CheckoutPage` | `src/pages/customer/CheckoutPage.tsx` | `export function CheckoutPage()` | Checkout page |

### Pages (Seller)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `SellerDashboardPage` | `src/pages/seller/SellerDashboardPage.tsx` | `export function SellerDashboardPage()` | Seller dashboard |
| `SellerOrdersPage` | `src/pages/seller/SellerOrdersPage.tsx` | `export function SellerOrdersPage()` | Seller orders page |
| `SellerCravingsPage` | `src/pages/seller/SellerCravingsPage.tsx` | `export function SellerCravingsPage()` | Seller cravings page |
| `MenuPage` | `src/pages/seller/MenuPage.tsx` | `export function MenuPage()` | Menu page |
| `FoodDropsPage` | `src/pages/seller/FoodDropsPage.tsx` | `export function FoodDropsPage()` | Food drops page |
| `BatchesPage` | `src/pages/seller/BatchesPage.tsx` | `export function BatchesPage()` | Batches page |
| `AnalyticsPage` | `src/pages/seller/AnalyticsPage.tsx` | `export function AnalyticsPage()` | Analytics page |
| `SettingsPage` | `src/pages/seller/SettingsPage.tsx` | `export function SettingsPage()` | Settings page |
| `NewOfferPage` | `src/pages/seller/NewOfferPage.tsx` | `export function NewOfferPage()` | New offer page |

### Components (Shared)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `Button` | `src/components/shared/Button.tsx` | `export const Button = forwardRef(...)(...)` | Primary button component |
| `Modal` | `src/components/shared/Modal.tsx` | `export function Modal({...})` | Modal dialog |
| `SectionHeader` | `src/components/shared/SectionHeader.tsx` | `export function SectionHeader({...})` | Section header |
| `Toaster` | `src/components/shared/Toaster.tsx` | `export function Toaster()` | Toast notifications |
| `LoadingState` | `src/components/shared/LoadingState.tsx` | `export function LoadingState({...})` | Loading state |
| `EmptyState` | `src/components/shared/EmptyState.tsx` | `export function EmptyState({...})` | Empty state |
| `Avatar` | `src/components/shared/Avatar.tsx` | `export function PersonAvatar({...})`, `export function ChefAvatar({...})`, `export function AvatarStack({...})` | Avatar components |
| `Badge` | `src/components/shared/Badge.tsx` | `export function Badge({...})`, `export function VerifiedBadge({...})`, `export function StatusBadge({...})`, `export function VegBadge({...})`, `export function FreshBadge({...})` | Badge components |
| `Doodle` | `src/components/shared/Doodle.tsx` | `export function ScribbleUnderline({...})`, `export function Sparkle({...})`, `export function HandArrow({...})`, `export function StarDoodle({...})`, `export function ChilliDoodle({...})`, `export function TomatoDoodle({...})`, `export function LeafDoodle({...})` | Doodle decorative elements |
| `Logo` | `src/components/shared/Logo.tsx` | `export function Logo({...})`, `export function LogoMark({...})` | Logo components |
| `Form` | `src/components/shared/Form.tsx` | `export function Field({...})`, `export function Stepper({...})`, `export const TextInput`, `export const TextArea`, `export const Select`, `export function Chip({...})`, `export function Switch({...})` | Form components |
| `Illustrations` | `src/components/shared/Illustrations.tsx` | `export function ThaliArt({...})`, `export function PotArt({...})`, `export function BowlArt({...})`, `export function KitchenArt({...})`, `export function DeliveryArt({...})` | Illustrative art components |
| `Misc` | `src/components/shared/Misc.tsx` | `export function ProgressBar({...})`, `export function Rating({...})`, `export function EstimateNote({...})`, `export function DataChip({...})`, `export function DotDivider({...})` | Miscellaneous components |
| `CustomerAppBar` | `src/components/shared/CustomerAppBar.tsx` | `export function CustomerAppBar({...})` | Customer app bar |
| `Logo` (shared) | `src/components/shared/Logo.tsx` | `export function Logo({...})`, `export function LogoMark({...})` | Shared logo |

### Components (Customer)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `BottomNavigation` | `src/components/customer/BottomNavigation.tsx` | `export function BottomNavigation()` | Bottom navigation |
| `ChefCard` | `src/components/customer/ChefCard.tsx` | `export function ChefCard({chef, className})` | Chef card |
| `ChefOfferCard` | `src/components/customer/ChefOfferCard.tsx` | `export function ChefOfferCard({offer, compact})` | Chef offer card |
| `ChefProfileModal` | `src/components/customer/ChefProfileModal.tsx` | `export function ChefProfileModal({...})` | Chef profile modal |
| `DemandCircleCard` | `src/components/customer/DemandCircleCard.tsx` | `export function DemandCircleCard({...})` | Demand circle card |
| `CircleMiniCard` | `src/components/customer/DemandCircleCard.tsx` | `export function CircleMiniCard({...})` | Mini circle card |
| `FoodDropCard` | `src/components/customer/FoodDropCard.tsx` | `export function FoodDropCard({drop})` | Food drop card |
| `LocationSheet` | `src/components/customer/LocationSheet.tsx` | `export function LocationSheet({...})` | Location sheet |
| `OrderTimeline` | `src/components/customer/OrderTimeline.tsx` | `export function OrderTimeline({...})` | Order timeline |

### Components (Seller)

| Function | File | Signature | Purpose |
|---|---|---|---|
| `MetricCard` | `src/components/seller/MetricCard.tsx` | `export function MetricCard({...})` | Metric card |
| `SellerPageHeader` | `src/components/seller/SellerPageHeader.tsx` | `export function SellerPageHeader({...})`, `export function SellerSection({...})` | Seller page header |

### Data & Utils

| Function | File | Signature | Purpose |
|---|---|---|---|
| `cn` | `src/utils/cn.ts` | `export function cn(...inputs: ClassValue[])` | Class name merger |
| `plural` | `src/utils/cn.ts` | `export const plural(count, singular, pluralWord?)` | Plural helper |
| `initials` | `src/utils/cn.ts` | `export const initials(name)` | Initials generator |
| `clamp` | `src/utils/cn.ts` | `export const clamp(value, min, max)` | Value clamper |
| `titleCase` | `src/utils/cn.ts` | `export const titleCase(value)` | Title case converter |
| `nowLabel` | `src/utils/cn.ts` | `export const nowLabel()` | Current time label |
| `todayLabel` | `src/utils/cn.ts` | `export const todayLabel()` | Today label |
| `uid` | `src/utils/cn.ts` | `export const uid(prefix?)` | UUID generator |
| `slugify` | `src/utils/cn.ts` | `export const slugify(value)` | Slug generator |
| `inr` | `src/utils/cn.ts` | `export const inr(value)` | INR formatter |
| `apiBaseUrl` | `src/utils/env.ts` | `export const apiBaseUrl` | API base URL |
| `supabaseUrl` | `src/utils/env.ts` | `export const supabaseUrl` | Supabase URL |
| `supabaseAnonKey` | `src/utils/env.ts` | `export const supabaseAnonKey` | Supabase anon key |
| `demoMode` | `src/utils/env.ts` | `export const demoMode` | Demo mode flag |
| `enableTracing` | `src/utils/env.ts` | `export const enableTracing` | Tracing enable flag |
| `extractCravingLocal` | `src/services/ai/extractCraving.ts` | `export function extractCravingLocal(input, area)` | Local craving extraction |
| `cravingSuggestions` | `src/services/ai/extractCraving.ts` | `export const cravingSuggestions` | Craving suggestions |
| `hasRole` | `src/services/api/auth.ts` | `export function hasRole(roleToCheck)` | Role check |
| `isCustomer` | `src/services/api/auth.ts` | `export function isCustomer()` | Customer check |
| `isSeller` | `src/services/api/auth.ts` | `export function isSeller()` | Seller check |
| `useAuth` | `src/services/api/auth.ts` | `export function useAuth()` | Auth hook |
| `matchesExistingCircle` | `src/services/craving/matching.ts` | `export function matchesExistingCircle(params)` | Circle matching |
| `buildCircleFor` | `src/services/craving/matching.ts` | `export function buildCircleFor(params)` | Build circle |
| `getBatchRecommendation` | `src/services/forecast/batchPlanner.ts` | `export function getBatchRecommendation(batch)` | Batch recommendation |
| `useGharSeStore` | `src/store/useGharSeStore.ts` | `export const useGharSeStore` | Main store hook |
| `selectLiveSellerMetrics` | `src/store/useGharSeStore.ts` | `export const selectLiveSellerMetrics` | Seller metrics selector |
| `selectCustomerOrders` | `src/store/useGharSeStore.ts` | `export const selectCustomerOrders` | Customer orders selector |
| `useToastStore` | `src/store/useToastStore.ts` | `export const useToastStore` | Toast store hook |
| `toast` | `src/store/useToastStore.ts` | `export const toast` | Toast creator |
| `downloadCsv` | `src/utils/cn.ts` | `export const downloadCsv(filename, rows)` | CSV download |
| `chefById` | `src/data/mockChefs.ts` | `export const chefById(id)` | Chef lookup by ID |
| `nextOrderStatus` | `src/data/mockOrders.ts` | `export const nextOrderStatus(order)` | Next order status |
| `orderProgress` | `src/data/mockOrders.ts` | `export const orderProgress(order)` | Order progress |
| `sellerActionLabel` | `src/data/mockOrders.ts` | `export const sellerActionLabel(order)` | Seller action label |
| `orderStatusLabels` | `src/data/mockOrders.ts` | `export const orderStatusLabels` | Order status labels |
| `orderStatusLabel` | `src/data/mockOrders.ts` | `export const orderStatusLabel(order)` | Order status label |
| `sellerActionLabel` | `src/data/mockOrders.ts` | `export const sellerActionLabel(order)` | Seller action label |
| `orderStatusTone` | `src/data/mockOrders.ts` | `export const orderStatusTone(status)` | Order status tone |
| `PAYOUTS` | `src/data/mockSeller.ts` | `export const PAYOUTS` | Payout constants |
| `seedNotifications` | `src/data/mockSeller.ts` | `export const seedNotifications` | Seed notifications |
| `seedMenu` | `src/data/mockSeller.ts` | `export const seedMenu` | Seed menu |
| `seedFoodDrops` | `src/data/mockSeller.ts` | `export const seedFoodDrops` | Seed food drops |
| `seedSeller` | `src/data/mockSeller.ts` | `export const seedSeller` | Seed seller |
| `seedBatches` | `src/data/mockBatches.ts` | `export const seedBatches` | Seed batches |
| `seedTasteMemory` | `src/data/mockBatches.ts` | `export const seedTasteMemory` | Seed taste memory |

### API Client

| Function | File | Signature | Purpose |
|---|---|---|---|
| `ApiClient` | `src/services/api/client.ts` | `export const api = new ApiClient()` | API client instance |

---

## KEY OBSERVATIONS

### 1. Backend Function Count
- **Total Python functions**: ~140+ across the codebase
- **Async functions**: ~95% of backend functions are async (leveraging SQLAlchemy async)
- **Synchronous functions**: Mostly utility/migration functions
- **Key areas**: API endpoints (~50 functions), Services (~30 functions), AI/ML (~15 functions), Dependencies (~10 functions)

### 2. Frontend Function Count
- **Total TypeScript/React functions**: ~100+ across the codebase
- **Components**: ~40+ reusable UI components
- **Hooks/Utils**: ~15+ utility functions and hooks
- **API helpers**: ~10+ API client and auth functions
- **Data/mock functions**: ~20+ mock data and utility functions

### 3. Design Patterns Observed

#### Backend Patterns:
- **Repository pattern**: Database operations encapsulated in services
- **Dependency injection**: FastAPI `Depends` used for auth and DB sessions
- **Exception handling**: Centralized exception handlers in `core/exceptions.py`
- **Caching**: Simple caching in embedding service
- **Seed data**: Database seeding functions for testing

#### Frontend Patterns:
- **Component-based**: Reusable UI components with prop-driven configurations
- **ForwardRef**: Many components use `forwardRef` for ref forwarding
- **Context/Store**: React query client and custom store for state management
- **Lazy loading**: Pages and some components use lazy loading
- **Type-safe**: Full TypeScript typings on all functions and components

### 4. Areas Requiring Attention

#### Backend:
- **Exception handlers**: All handlers are async, ensure consistent error formatting
- **Seed functions**: Some seed functions have potential for improvement (e.g., `seed_clusters_and_cravings`)
- **Forecast calculations**: Rule-based forecasts in `batch_forecaster.py` may need tuning
- **Semantic matcher**: Threshold of 0.75 is hardcoded in some places

#### Frontend:
- **Component prop-types**: Some components could benefit from better prop typing
- **Lazy loading**: Verify all lazy-loaded pages handle loading states properly
- **Accessibility**: Some components (modals, buttons) should verify ARIA compliance
- **Performance**: Some doodle/illustration components may have runtime performance impact

### 5. Function Quality Metrics

#### Backend:
- **Docstrings**: Most functions have docstrings (good practice)
- **Type hints**: Comprehensive type hints throughout
- **Error handling**: Try/except patterns present in AI/ML functions
- **Test coverage**: Test files exist but coverage varies

#### Frontend:
- **JSDoc**: Some components lack JSDoc comments
- **Prop validation**: React PropTypes not widely used (relying on TypeScript)
- **Side effects**: UseEffect patterns vary across components
- **Reusability**: Many components are page-specific rather than truly reusable

---

## RECOMMENDATIONS

1. **Increase test coverage** for backend API endpoints, especially order flow and craving parsing
2. **Add JSDoc comments** to frontend components lacking documentation
3. **Refactor AI/ML functions** to allow configurable thresholds (semantic matcher, forecaster)
4. **Improve type safety** on frontend by ensuring all props are properly typed
5. **Add integration tests** for the full order flow (craving → offer → reservation → order)
6. **Review exception handling** to ensure consistent error responses across all endpoints
7. **Optimize embedding service** caching strategy for production workloads
8. **Add type guards** for the various exception classes in the backend

---
*Audit generated on December 4, 2026. Total functions audited: ~240+ across backend and frontend.*