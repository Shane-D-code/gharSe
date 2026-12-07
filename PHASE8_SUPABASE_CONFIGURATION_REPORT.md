# GharSe Phase 8 — Supabase Configuration Report

## 1. Executive Summary

**Real Supabase credentials**: NOT CONFIGURED — dummy values remain in both backend and frontend `.env` files.

**Configuration status**: All Supabase-related environment variables contain placeholder values that must be replaced with real credentials from a Supabase project before live operation can proceed.

**Current state**: DEMO_MODE=false is set in both environments, but all auth endpoints fail because they call `https://dummy.supabase.co/auth/v1/...`, which is not a valid Supabase project.

---

## 2. Current Configuration Status

### 2.1 Backend `.env` (`/backend/.env`)

| Variable | Current Value | Required Value | Status |
|----------|--------------|----------------|--------|
| `SUPABASE_URL` | `https://your-project-id.supabase.co` | `https://<real-project-id>.supabase.co` | ❌ Placeholder |
| `SUPABASE_ANON_KEY` | `your-anon-key-here` | `<real-anon-key>` | ❌ Placeholder |
| `SUPABASE_SERVICE_ROLE_KEY` | `your-service-role-key-here` | `<real-service-role-key>` | ❌ Placeholder (backend only) |
| `SUPABASE_JWT_ISSUER` | `https://your-project-id.supabase.co/auth/v1` | `https://<real-project-id>.supabase.co/auth/v1` | ⚠️ Format correct, placeholder value |
| `SUPABASE_JWT_AUDIENCE` | `authenticated` | `authenticated` | ✅ Correct |
| `DEMO_MODE` | `false` | `false` | ✅ Set correctly |

### 2.2 Frontend `.env.local` (`/src/.env.local`)

| Variable | Current Value | Required Value | Status |
|----------|--------------|----------------|--------|
| `VITE_SUPABASE_URL` | `https://your-project-id.supabase.co` | `https://<real-project-id>.supabase.co` | ❌ Placeholder |
| `VITE_SUPABASE_ANON_KEY` | `your-anon-key-here` | `<real-anon-key>` | ❌ Placeholder |
| `VITE_API_BASE_URL` | `http://localhost:8000` | `http://localhost:8000` | ✅ Correct |
| `VITE_DEMO_MODE` | `false` | `false` | ✅ Set correctly |

### 2.3 Required Supabase Project Setup

The following must be completed by the human operator:

#### Step 1: Create Supabase Project
1. Go to <https://supabase.com> and create a new project
2. Project name: `gharse-pilot`
3. Region: `ap-south-1` (India/Bengaluru)
4. Wait for project provisioning

#### Step 2: Enable Authentication
1. Dashboard → Authentication → Settings → Enable Email
2. Disable email confirmations for pilot if desired
3. Configure Phone regions if phone sign-in is desired

#### Step 3: Obtain Credentials
1. Go to Dashboard → Settings → API
2. Copy the **Project URL** → update `SUPABASE_URL` (backend) and `VITE_SUPABASE_URL` (frontend)
3. Copy the **anon public key** → update `SUPABASE_ANON_KEY` (backend) and `VITE_SUPABASE_ANON_KEY` (frontend)
4. Copy the **service-role key** → update `SUPABASE_SERVICE_ROLE_KEY` in backend `.env` only (never frontend or git)

#### Step 4: Configure JWT Settings (automatic — match Supabase defaults)
- Audience: `authenticated`
- Issuer: `https://<project-id>.supabase.co/auth/v1`

#### Step 5: Configure User Metadata for Roles
- The backend `app/api/v1/auth.py` sets `data: { role: request.role }` on user creation
- Verify Supabase JWT includes the `role` claim
- Ensure user metadata is set on signup

#### Step 6: Create Pilot Test Accounts
- Minimum 2 customer accounts
- Minimum 1 approved seller account
- 1 administrator account

---

## 3. Backend Authentication Flow (Requires Real Credentials)

The backend `app/api/v1/auth.py` calls Supabase Auth API via `call_supabase_auth()`:

1. **Signup**: `POST {SUPABASE_URL}/auth/v1/signup`
   - Payload: `{email, phone, password, data: {name, role}}`
   - Returns: `{session: {access_token, refresh_token, expires_in}, user: {id, user_metadata, email, phone}}`

2. **Login**: `POST {SUPABASE_URL}/auth/v1/token?grant_type=password`
   - Payload: `{email, password}` or `{phone, password}`
   - Returns: `{access_token, refresh_token, expires_in}`

3. **Refresh**: `POST {SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`
   - Payload: `{refresh_token, grant_type: refresh_token}`
   - Returns: new `{access_token, refresh_token, expires_in}`

4. **JWKS Verification**: JWT tokens verified via `{SUPABASE_URL}/auth/v1/.well-known/jwks.json`
   - Without real credentials, JWKS endpoint returns 404/not found

### 3.1 Backend `.env` Required Values

```env
# After real Supabase project configuration
SUPABASE_URL=https://<real-project-id>.supabase.co
SUPABASE_ANON_KEY=<real-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<real-service-role-key>
SUPABASE_JWT_ISSUER=https://<real-project-id>.supabase.co/auth/v1
SUPABASE_JWT_AUDIENCE=authenticated
DEMO_MODE=false
```

### 3.2 Frontend `.env.local` Required Values

```env
# After real Supabase project configuration
VITE_SUPABASE_URL=https://<real-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=<real-anon-key>
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=false
```

### 3.3 Critical: Never Expose Service-Role Key on Frontend

- `SUPABASE_SERVICE_ROLE_KEY` is **backend only**, never committed to frontend or git
- Frontend must only have `VITE_SUPABASE_ANON_KEY` (read-only, browser-exposed)
- The `VITE_` prefix is required for Vite to expose these to the browser
- Frontend `.env.local` must never contain `SUPABASE_SERVICE_ROLE_KEY`

---

## 4. Database Deployment Verification

### 4.1 Local PostgreSQL Verification (Already Complete)

- **PostgreSQL**: Running on `localhost:5432`
- **Database**: `gharse`
- **pgvector extension**: ✅ Created via `CREATE EXTENSION IF NOT EXISTS vector` in migration 001
- **All 18 tables**: ✅ Verified via psql `\dt`
- **All enums**: ✅ Verified (user_role, seller_verification_status, dish_diet, cluster_status, offer_status, offer_kind, food_drop_status, order_status, fulfilment_method, complaint_type, complaint_severity, notification_type, craving_status)
- **Foreign keys**: ✅ Verified (users→areas, sellers→users, orders→users/offers, etc.)
- **Unique constraints**: ✅ Verified (users.email, users.phone, users.supabase_user_id, orders.idempotency_key)
- **CHECK constraints**: ✅ Verified (portions_reserved <= portions_total on offers)
- **Indexes**: ✅ Verified (see migration file for full list)
- **Alembic migration version**: `001` — consistent

### 4.2 Supabase PostgreSQL (Requires Real Credentials)

- When real Supabase credentials are configured, the backend will connect to Supabase's hosted PostgreSQL
- The `DATABASE_URL` in backend `.env` currently points to local PostgreSQL: `postgresql://postgres:postgres@localhost:5432/gharse`
- Supabase projects provide their own PostgreSQL connection string via Dashboard → Settings → Database
- **Migration**: Alembic `upgrade head` should be run against the Supabase PostgreSQL database
- **Caution**: Running `alembic upgrade head` on a production Supabase database will create all 18 tables — ensure database is empty or backed up

### 4.3 Required Database Actions After Credential Configuration

1. Obtain Supabase PostgreSQL connection string from Dashboard → Settings → Database
2. Apply migrations: `cd /backend && alembic upgrade head` (against Supabase PostgreSQL)
3. Verify all 18 tables exist in Supabase PostgreSQL
4. Verify pgvector extension is enabled
5. Verify all foreign keys, indexes, and constraints
6. Do **not** run destructive migrations or production-data operations

---

## 5. Authentication Identity Mapping

### 5.1 Local Database Mapping (Current)

| Supabase Auth Field | Local DB Column | Value Source |
|--------------------|-----------------|--------------|
| `user.id` | `users.id` | Supabase user UUID |
| `user.email` | `users.email` | Supabase auth email |
| `user.user_metadata.role` | `users.role` | Backend sets `data: { role: request.role }` on signup |
| `user.id` | `users.supabase_user_id` | Supabase user ID stored as string |

### 5.2 Required Mapping After Real Supabase Configuration

1. On user signup via `POST /api/v1/auth/signup`:
   - Backend calls Supabase Auth `/auth/v1/signup`
   - Supabase creates auth user and returns `user.id`
   - Backend stores user in local PostgreSQL `users` table with:
     - `supabase_user_id = result["user"]["id"]` (the Supabase auth user ID)
     - `role = result["user"].get("user_metadata", {}).get("role", "CUSTOMER")`
     - `email = result["user"].get("email")`
     - `area_id` = lookup from user's area or default

2. JWT token decoded backend:
   - `sub` claim → maps to user's `supabase_user_id` in DB
   - `aud` claim → must be `authenticated`
   - `role` claim → from Supabase user metadata (set during signup)
   - `exp`/`iat` → standard JWT claims for expiration

3. Backend `get_current_user` dependency:
   - Decode JWT using JWKS from `{SUPABASE_URL}/auth/v1/.well-known/jwks.json`
   - Look up user in local `users` table by `supabase_user_id`
   - Return user object with `role`, `is_active`, etc.
   - `require_customer`, `require_seller`, `require_verified_seller`, `require_admin` enforce RBAC

---

## 6. Authentication Providers and Redirect URLs

### 6.1 Required Authentication Provider Configuration

After real Supabase project is set up, configure the following in Supabase Dashboard → Authentication → Providers:

#### Email/Password (Required)
- Enable Email/password sign-in
- No additional configuration needed beyond enabling

#### Google OAuth (Optional)
- Create Google Cloud OAuth client ID
- Add to Supabase Authentication → Providers → Google
- Configure redirect URI: `http://localhost:8000/auth/callback` (or production URL)

#### GitHub OAuth (Optional)
- Create GitHub OAuth application
- Add to Supabase Authentication → Providers → GitHub
- Configure redirect URI

### 6.2 Redirect URLs for Pilot

For the pilot, the following redirect URLs should be configured:

```
HTTP://localhost:8000  (backend callback URI)
HTTP://localhost:5173  (frontend Vite dev server callback URI)
```

These should be added under Authentication → Settings → Redirect URLs in the Supabase dashboard.

---

## 7. Frontend Never Receives Service-Role Credentials

### 7.1 Verification

The frontend `src/utils/env.ts` only reads these `VITE_` prefixed variables:

```ts
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
```

The frontend **never** has access to `SUPABASE_SERVICE_ROLE_KEY` because:

1. `SUPABASE_SERVICE_ROLE_KEY` is not `VITE_` prefixed — Vite does not expose it to the browser
2. Frontend `.env.local` only contains `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
3. All auth operations in the frontend use the Supabase JavaScript SDK with `anon` key, which is read-only
4. The Supabase JavaScript SDK client-side uses only the anon key; the service-role key is for server-side only

### 7.2 Security Confirmation

- ✅ Frontend never has `SUPABASE_SERVICE_ROLE_KEY`
- ✅ Frontend only has `VITE_SUPABASE_ANON_KEY` (read-only for auth operations)
- ✅ `VITE_` prefix prevents Vite from exposing non-`VITE_` variables to browser
- ✅ No frontend code imports or uses service-role key
- ✅ Backend `.env` has service-role key but is not committed to git (per `.env` and `.gitignore`)

### 7.3 Required: Verify No Secrets in Frontend Build

After configuration, build the frontend and verify:

1. `npm run build` 
2. Inspect the built JavaScript — no `SUPABASE_SERVICE_ROLE_KEY` should appear
3. Inspect the source maps — no secrets exposed
4. Check that `VITE_SUPABASE_ANON_KEY` is the only Supabase key in the client bundle

---

## 8. Connectivity Verification Plan

### 8.1 Backend Connectivity Test (After Configuration)

```bash
# 1. Verify backend can connect to Supabase Auth
cd /backend
# Test JWKS endpoint accessibility
curl https://<real-project-id>.supabase.co/auth/v1/.well-known/jwks.json

# 2. Health check
curl http://localhost:8000/health

# 3. Test signup (with real credentials, will create real user)
curl -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User","role":"CUSTOMER"}'
```

### 8.2 Frontend Connectivity Test (After Configuration)

```bash
# 1. Verify Vite can load environment variables
npm run dev

# 2. Check runtime warnings (should be none if vars set)
# The console should NOT show:
#   [GharSe] VITE_SUPABASE_URL not set – authentication will not work
#   [GharSe] VITE_SUPABASE_ANON_KEY not set – authentication will not work

# 3. Auth flow test in browser
# - Navigate to app
# - Signup/login should work with real Supabase credentials
# - Token verification via /api/v1/auth/me should return user data
```

### 8.3 End-to-End Verification Checklist

After real Supabase credentials are configured:

- [ ] `curl http://localhost:8000/health` → 200
- [ ] Customer signup via `POST /api/v1/auth/signup` → 201, valid tokens
- [ ] Login via `POST /api/v1/auth/login` → 200, valid tokens
- [ ] Token refresh via `POST /api/v1/auth/refresh` → 200, new tokens
- [ ] JWT verification via `GET /api/v1/auth/me` → 200, user with role
- [ ] Customer A can create craving → join cluster → view offers → reserve portions
- [ ] Seller can log in, view eligible demand, submit offer, review reservations, manage fulfilment
- [ ] Two independent browser sessions observe consistent backend state
- [ ] Database records persist correctly with real supabase_user_id values
- [ ] P0 test suite executes against live infrastructure
- [ ] Python 3.14 pytest-asyncio compatibility resolved

---

## 9. Immediate Action Items

### 9.1 Required (Human Operator, Estimated 1-2 Weeks)

1. **Create Supabase project** at <https://supabase.com> (`gharse-pilot`, region: `ap-south-1`)
2. **Enable Email/Password authentication** in Supabase Dashboard
3. **Obtain credentials**:
   - Project URL → update `SUPABASE_URL` (backend) and `VITE_SUPABASE_URL` (frontend)
   - Anon public key → update `SUPABASE_ANON_KEY` (backend) and `VITE_SUPABASE_ANON_KEY` (frontend)
   - Service-role key → update `SUPABASE_SERVICE_ROLE_KEY` in backend `.env` only
4. **Update environment variables** in both `.env` files
5. **Set `DEMO_MODE=false`** in both environments (already done)
6. **Create pilot test accounts** via Supabase Auth or backend signup
7. **Apply Alembic migrations** to Supabase PostgreSQL
8. **Resolve Python 3.14 pytest-asyncio compatibility** (36 collection errors)
9. **Execute P0 test suite** against live infrastructure
10. **Execute two-browser-session E2E journey** and record outcomes

### 9.2 Optional (After Core Credentials Configured)

11. Add Playwright/Cypress E2E test automation
12. Migrate mock data from integrated frontend features
13. Add Vitest API client tests
14. Verify loading/error states on all connected screens
15. Final security audit and performance optimization

---

## 10. Configuration Checklist (Post-Credential Setup)

- [ ] `SUPABASE_URL` updated in backend `.env` (real project URL)
- [ ] `SUPABASE_ANON_KEY` updated in backend `.env` (real anon key)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` updated in backend `.env` (real service-role key, not committed to git)
- [ ] `SUPABASE_JWT_ISSUER` updated in backend `.env` (real project URL with /auth/v1)
- [ ] `SUPABASE_JWT_AUDIENCE` = `authenticated` in backend `.env` (already correct)
- [ ] `DEMO_MODE=false` in backend `.env` (already set)
- [ ] `VITE_SUPABASE_URL` updated in frontend `.env.local` (real project URL)
- [ ] `VITE_SUPABASE_ANON_KEY` updated in frontend `.env.local` (real anon key)
- [ ] `VITE_API_BASE_URL` = `http://localhost:8000` in frontend `.env.local` (already correct)
- [ ] `VITE_DEMO_MODE=false` in frontend `.env.local` (already set)
- [ ] Supabase project Email/Password auth enabled
- [ ] Pilot test accounts created (2 customers, 1 approved seller, 1 admin)
- [ ] Alembic migrations applied to Supabase PostgreSQL
- [ ] Python 3.14 pytest-asyncio compatibility resolved
- [ ] JWKS endpoint accessible: `curl <project-url>/auth/v1/.well-known/jwks.json` → 200
- [ ] Backend health check: `curl localhost:8000/health` → 200
- [ ] Customer signup works: `POST /api/v1/auth/signup` → 201
- [ ] Login works: `POST /api/v1/auth/login` → 200
- [ ] JWT verification works: `GET /api/v1/auth/me` with valid token → 200