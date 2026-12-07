# GharSe Supabase Live Configuration Guide

## Overview
This guide explains how to configure GharSe for live operation with real Supabase credentials. 
Currently, the system uses dummy credentials (`https://dummy.supabase.co`) for development and demo mode.

**Important**: Never commit service-role credentials to the frontend or git repository. 
The frontend only uses the read-only anon key. All Supabase Auth operations are mediated by the backend.

---

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a project name (e.g., `gharse-pilot`)
3. Select a region close to your users (e.g., `ap-south-1` for India/Bengaluru)
4. Wait for the project to be provisioned

---

## 2. Enable Email/Password Authentication

1. In the Supabase Dashboard, go to **Authentication → Settings**
2. Under **Authentication methods**, enable **Email**
3. Configure **Email confirmations** if desired (can be disabled for pilot)
4. Set **Phone regions** if phone sign-in is desired
5. Save changes

---

## 3. Configure Environment Variables

### Backend `.env` (`/backend/.env`)

```env
# App
APP_NAME=GharSe
APP_ENV=production
DEBUG=false
API_V1_PREFIX=/api/v1

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gharse

# Supabase Auth (REQUIRED - replace with real credentials)
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
SUPABASE_JWT_ISSUER=https://your-project-id.supabase.co/auth/v1
SUPABASE_JWT_AUDIENCE=authenticated

# LLM Provider
LLM_PROVIDER=openai
LLM_API_KEY=your-openai-api-key
LLM_MODEL=gpt-4o-mini
LLM_TIMEOUT=4.0

# Embeddings
EMBEDDING_MODEL=intfloat/multilingual-e5-small
EMBEDDING_DIM=384
EMBEDDING_BATCH_SIZE=32

# Frontend origins (for CORS)
FRONTEND_ORIGINS=http://localhost:5173,http://localhost:3000

# Swiggy MCP (optional)
SWIGGY_MCP_ENABLED=false
SWIGGY_MCP_SERVER_URL=
SWIGGY_MCP_AUTH_TOKEN=
SWIGGY_DISCOVERY_ENABLED=false
SWIGGY_MENU_LOOKUP_ENABLED=false
SWIGGY_TRACKING_ENABLED=false

# Storage
SUPABASE_STORAGE_URL=
SUPABASE_STORAGE_BUCKET=gharse-files

# Rate limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=60

# Timezone
DEFAULT_TIMEZONE=Asia/Kolkata

# Demo mode - MUST be false for live operation
DEMO_MODE=false
```

### Frontend `.env` (create at `/src/.env.local` or set in Vite)

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_API_BASE_URL=http://localhost:8000
VITE_DEMO_MODE=false
```

**Important**: 
- Frontend should **never** have `SUPABASE_SERVICE_ROLE_KEY` - only `VITE_SUPABASE_ANON_KEY`
- The `VITE_` prefix is required for Vite to expose these to the browser
- Backend uses non-prefixed `SUPABASE_` variables from its `.env`

---

## 4. Configure Supabase Dashboard Settings

### 4.1 User Metadata for Roles

1. Go to **Authentication → User metadata**
2. Ensure the backend sets `role` in user metadata on signup
3. The backend `app/api/v1/auth.py` sets `data: { role: request.role }` on user creation
4. Verify that Supabase JWT includes the `role` claim

### 4.2 JWT Settings

1. Go to **Authentication → JWT**
2. Verify the audience matches: `authenticated`
3. Verify the issuer matches: `https://<project-id>.supabase.co/auth/v1`
4. These should match the backend `.env` `SUPABASE_JWT_ISSUER` and `SUPABASE_JWT_AUDIENCE`

### 4.3 Row Level Security (RLS)

The backend handles authentication via JWT verification, so RLS policies may not be strictly required.
However, if you enable direct DB access, configure RLS policies:
- `users` table: Allow authenticated users to read own data
- `orders`, `cravings`, `offers` tables: Appropriate policies based on role

---

## 5. Test Backend Auth Endpoints

Once credentials are configured, verify the backend works:

```bash
cd /Users/shantanu/Desktop/ghar_se/backend

# Health check
curl http://localhost:8000/health

# Customer signup
curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","phone":"+91 98450 12345","password":"password123","name":"Test Customer","role":"CUSTOMER"}'

# Seller signup
curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","phone":"+91 98450 12345","password":"password123","name":"Test Seller","role":"SELLER"}'

# Login
curl -s -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer@example.com","password":"password123"}'

# Token refresh
# (use refresh_token from login response)
```

---

## 6. Frontend Authentication Flow

### 6.1 Login Flow

1. User enters email/phone + password in the login form
2. Frontend calls `POST /api/v1/auth/login` (via API client)
3. Backend calls Supabase Auth `/auth/v1/token?grant_type=password`
4. Backend returns `TokenResponse` with `access_token` and `refresh_token`
5. Frontend `api.setToken(accessToken)` for subsequent requests
6. User session stored in Zustand store

### 6.2 Signup Flow

1. User provides email, phone, password, name, role (CUSTOMER/SELLER)
2. Frontend calls `POST /api/v1/auth/signup`
3. Backend calls Supabase Auth `/auth/v1/signup`
4. User account created in Supabase Auth
5. Backend creates `User` record in PostgreSQL
6. Backend returns tokens and user profile
7. Frontend stores auth state

### 6.3 Session Restoration (App Startup)

1. On app mount, call `initializeAuth()`
2. If `VITE_DEMO_MODE=true` → set demo auth state (existing behavior)
3. If real credentials → call `restoreSession()`
4. `restoreSession()` calls `GET /api/v1/auth/me`
5. Backend verifies JWT, returns user if valid session exists
6. If no valid session → user must login

### 6.4 Token Refresh

1. Access tokens expire (typically 1 hour)
2. When token expires, API calls return 401
3. Frontend calls `refreshToken(refreshToken)`
4. Backend calls Supabase `/auth/v1/token?grant_type=refresh_token`
5. New access token returned, `api.setToken()` updated
6. Continue flow without user interruption

### 6.5 Logout

1. `logout()` clears `api.clearToken()`
2. Resets auth state in Zustand store
3. Client discards tokens – backend has no session revocation
4. User must re-login to regain access

---

## 7. Migration from Demo Mode to Live

### 7.1 Demo Seed Data

Currently, the system has seed data for demo mode:
- 3 seed users (1 customer, 1 seller, 1 admin)
- 6 test sellers with various verification statuses
- Mock cravings, offers, orders, etc.

### 7.2 Migration Steps

1. **Set `DEMO_MODE=false`** in both backend and frontend `.env`
2. **Create real user accounts** via signup flow (or import from demo data)
3. **Update user records** in PostgreSQL with real `supabase_user_id` values
4. **Seed seller data** with real verification records
5. **Test all auth flows** with real accounts

### 7.3 Verifying Migration

1. Signup a new customer account → verify user appears in PostgreSQL `users` table
2. Signup a new seller account → verify seller profile created with `verification_status=APPROVED`
3. Login with real credentials → verify JWT token is valid and role is recognized
4. Create a craving → verify it persists in PostgreSQL with real customer_id
5. Create an offer as seller → verify seller_id links correctly

---

## 8. Security Checklist

- [ ] Real Supabase credentials in both backend `.env` and frontend env
- [ ] `DEMO_MODE=false` in backend (true uses dummy credentials)
- [ ] Email/password authentication enabled in Supabase Dashboard
- [ ] JWT audience/issuer matching between Supabase and backend config
- [ ] Rate limiting configured (`RATE_LIMIT_REQUESTS`, `RATE_LIMIT_WINDOW`)
- [ ] CORS configured (`FRONTEND_ORIGINS` in backend .env)
- [ ] Frontend does NOT have service-role key (`SUPABASE_SERVICE_ROLE_KEY`)
- [ ] Supabase project is active (not suspended or deleted)
- [ ] Password minimum length configured (8 characters)
- [ ] Allowed email domains configured if restricting signups

---

## 9. Credential Security

### Never expose to the browser:
- `SUPABASE_SERVICE_ROLE_KEY` - has full admin privileges
- Any non-`VITE_` prefixed Supabase keys in frontend code

### Safe practices:
- **Frontend**: Only `VITE_SUPABASE_ANON_KEY` (read-only for auth operations)
- **Backend**: Both `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`
- **Environment separation**: Different credentials per environment (dev/staging/prod)
- **Rotation**: Rotate keys periodically through Supabase Dashboard
- **Monitoring**: Monitor Supabase auth logs for unusual activity

### What the frontend does:
- Never calls Supabase APIs directly
- Never sees the service-role key
- Only sends username/password to `/api/v1/auth/login` or `/api/v1/auth/signup`
- Token management (`setToken`, `clearToken`) handled by auth service

### What the backend does:
- Mediates all Supabase Auth operations
- Calls Supabase Auth `/auth/v1/signup` with user data
- Calls Supabase Auth `/auth/v1/token` with password grant or refresh grant
- Verifies incoming JWT tokens via JWKS endpoint
- Extracts user identity and role from verified token payload
- Returns sanitized user profile (no secrets) to frontend
- Handles session management and token refresh