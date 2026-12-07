# GharSe Authentication Setup

This document provides instructions for setting up Supabase authentication for the GharSe application.

## Prerequisites

- A Supabase project created at https://supabase.com
- Node.js and npm installed (for frontend)
- Python and UV/Uvicorn installed (for backend)

## Backend Supabase Configuration

### 1. Update Backend .env

Edit `/Users/shantanu/Desktop/ghar_se/backend/.env` with your Supabase credentials:

```
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
SUPABASE_JWT_ISSUER=https://your-project-id.supabase.co/auth/v1
SUPABASE_JWT_AUDIENCE=authenticated
DEMO_MODE=false  # Set to false for production
```

### 2. Verify Supabase JWT Configuration

The backend uses Supabase's JWKS (JSON Web Key Set) endpoint to verify JWT tokens.

- JWKS URL: `https://<project-id>.supabase.co/auth/v1/.well-known/jwks.json`
- Algorithm: RS256
- Audience: `authenticated`
- Issuer: `https://<project-id>.supabase.co/auth/v1`

Ensure the Supabase project is accessible and the JWT keys are valid.

### 3. Test Backend Auth Endpoints

```bash
cd /Users/shantanu/Desktop/ghar_se/backend
# Health check
curl http://localhost:8000/health

# Auth test (will fail without valid credentials)
curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123","name":"Test","role":"CUSTOMER"}'
```

### 4. Backend Dependencies

The backend Supabase auth is configured in `app/core/security.py` which:
- Fetches JWKS from the Supabase `.well-known` endpoint
- Caches keys for 1 hour
- Verifies tokens using `jose` library (Python)
- Extracts role from `app_metadata` or `user_metadata`

## Frontend Supabase Configuration

### 1. Add Environment Variables

Edit `/Users/shantanu/Desktop/ghar_se/.env.local` or set Vite env variables:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Frontend Authentication Flow

The frontend integrates with Supabase via the backend – the backend mediates all Supabase Auth API calls. This prevents exposing the service-role key to the browser.

#### Login Flow

1. User enters email/phone + password in the login form
2. Frontend calls `POST /api/v1/auth/login`
3. Backend calls Supabase Auth `/auth/v1/token?grant_type=password`
4. Backend returns `TokenResponse` with `access_token` and `refresh_token`
5. Frontend `api.setToken(accessToken)` for subsequent requests
6. User session stored in Zustand store

#### Signup Flow

1. User provides email, phone, password, name, role (CUSTOMER/SELLER)
2. Frontend calls `POST /api/v1/auth/signup`
3. Backend calls Supabase Auth `/auth/v1/signup`
4. User account created in Supabase Auth
5. Backend returns tokens and user profile
6. Frontend stores auth state

#### Session Restoration (App Startup)

1. On app mount, call `initializeAuth()`
2. If `VITE_DEMO_MODE=true` → set demo auth state
3. If real credentials → call `restoreSession()`
4. `restoreSession()` calls `GET /api/v1/auth/me`
5. Backend verifies JWT, returns user if valid session exists
6. If no valid session → user must login

#### Token Refresh

1. Access tokens expire (typically 5 minutes - 1 hour)
2. When token expires, API calls return 401
3. Frontend can call `refreshToken(refreshToken)` 
4. Backend calls Supabase `/auth/v1/token?grant_type=refresh_token`
5. New access token returned, `api.setToken()` updated

#### Logout

1. `logout()` clears `api.clearToken()`
2. Resets auth state in Zustand store
3. Client discards tokens – backend has no session revocation
4. User must re-login to regain access

### 3. Role-Based Access Control

The backend enforces role checks via dependency injection:

| Dependency | Role Required | Description |
|------------|-------------|-------------|
| `get_current_user` | Any authenticated user | Verifies JWT, returns User model |
| `require_customer` | CUSTOMER or ADMIN | Raises 403 otherwise |
| `require_seller` | SELLER or ADMIN | Raises 403 otherwise |
| `require_verified_seller` | SELLER with APPROVED status | Also checks `verification_status == 'APPROVED'` and `is_suspended == False` |
| `require_admin` | ADMIN only | Raises 403 if not admin |

### 4. Supabase Dashboard Configuration

In your Supabase project dashboard:

1. **Authentication → Settings** – Configure allowed email domains, phone regions
2. **Authentication → User Metadata** – Ensure `role` claim is set correctly
   - On signup, backend sets `data: { role: request.role }` in user metadata
3. **Authentication → JWT Settings** – Verify the audience and issuer match backend config
4. **Row Level Security (RLS)** – Configure policies for tables if direct DB access is needed

### 5. Troubleshooting Authentication

#### Common Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| `login` returns "Authentication failed" | Invalid email/password, or Supabase credentials misconfigured | Verify email/password correct; check `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` |
| `restoreSession` returns "No active session" | No valid JWT in localStorage, or session expired | User must login fresh; check token expiry |
| `get_current_user` returns 401 | Missing or malformed Authorization header | Ensure `Authorization: Bearer <token>` header is sent |
| Roles not recognized | Frontend supplies role independently | Never trust frontend-supplied roles; backend verifies via JWT |
| Seller cannot access dashboard | `require_verified_seller` fails | Seller must have `verification_status == 'APPROVED'` in backend |

#### Debug Checklist

- [ ] `VITE_SUPABASE_URL` set correctly (no trailing slash issues)
- [ ] `VITE_SUPABASE_ANON_KEY` set correctly (copy from Supabase Dashboard → Settings → API)
- [ ] Backend `.env` has matching `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- [ ] `DEMO_MODE` is `false` for production (true uses dummy credentials)
- [ ] Supabase project is active (not suspended or deleted)
- [ ] User signs up with valid email format
- [ ] Password meets minimum length (8 characters)

### 6. Production Checklist

- [ ] Real Supabase credentials in both frontend `.env` and backend `.env`
- [ ] `DEMO_MODE=false` in backend
- [ ] Email/password authentication enabled in Supabase Dashboard
- [ ] RLS policies configured if needed (backend handles auth, RLS may not be required)
- [ ] JWT audience/issuer matching between Supabase and backend config
- [ ] Rate limiting configured (`RATE_LIMIT_REQUESTS`, `RATE_LIMIT_WINDOW` in backend .env)
- [ ] CORS configured if frontend on different domain (`FRONTEND_ORIGINS` in backend .env)

## Credential Security

### Never Expose Service-Role Keys to the Browser

The Supabase **service-role key** has full admin privileges and should NEVER be placed in:
- Frontend environment variables (VITE_ prefixed)
- Client-side code
- Git repositories
- Public npm packages

### Safe Practices

- **Frontend**: Only use `VITE_SUPABASE_ANON_KEY` (read-only for auth operations)
- **Backend**: Use both `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`
- **Environment separation**: Different credentials per environment (dev/staging/prod)
- **Rotation**: Rotate keys periodically through Supabase Dashboard
- **Monitoring**: Monitor Supabase auth logs for unusual activity

### What the Frontend Does

The frontend `/api/v1/auth/*` endpoints act as a proxy to Supabase Auth. The actual Supabase API calls are made by the backend, so:

- Frontend never sees the Supabase service-role key
- Frontend never calls Supabase APIs directly
- Frontend only sends username/password to `/api/v1/auth/login` or `/api/v1/auth/signup`
- Token management (`setToken`, `clearToken`) is handled by the auth service

### What the Backend Does

The backend mediates all Supabase Auth operations:

- Calls Supabase Auth `/auth/v1/signup` with user data
- Calls Supabase Auth `/auth/v1/token` with password grant or refresh grant
- Verifies incoming JWT tokens via JWKS endpoint
- Extracts user identity and role from verified token payload
- Returns sanitized user profile (no secrets) to frontend
- Handles session management and token refresh