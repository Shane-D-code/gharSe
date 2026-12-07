/**
 * GharSe Authentication Service
 * 
 * Integrates with Supabase Auth infrastructure.
 * Handles signup, login, logout, session restoration, and token refresh.
 * 
 * Uses the Supabase JWT verification approach via the backend's
 * `/api/v1/auth/*` endpoints rather than calling Supabase APIs directly
 * from the frontend (to avoid exposing service-role keys to the browser).
 */

import { api, ApiResult, ApiError } from '../services/api/client'
import { supabaseUrl, supabaseAnonKey } from '../utils/env'
import { useGharSeStore } from '../store/useGharSeStore'
import { useToastStore } from '../store/useToastStore'
import type { Craving } from '../types'

/**
 * Authentication state tracked by the integration.
 */
export interface AuthState {
  isAuthenticated: boolean
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN' | null
  userId: string | null
  supabaseUserId: string | null
  name: string | null
  email: string | null
  phone: string | null
  areaId: string | null
  loginLoading: boolean
  signupLoading: boolean
}

/**
 * Login request shape matching the backend SignupRequest/LoginRequest.
 */
export interface LoginCredentials {
  email?: string
  phone?: string
  password: string
}

/**
 * Signup request shape.
 */
export interface SignupData {
  email?: string
  phone?: string
  password: string
  name: string
  role: 'CUSTOMER' | 'SELLER'
}

/**
 * Response from auth operations, normalized for the frontend.
 */
export interface AuthResult {
  success: boolean
  accessToken?: string
  refreshToken?: string
  user?: {
    id: string
    supabaseUserId: string
    name: string
    email: string
    phone?: string
    role: 'CUSTOMER' | 'SELLER' | 'ADMIN'
    areaId?: string
  }
  error?: string
}

/**
 * Login user credentials via the backend auth endpoint.
 * The backend calls Supabase Auth API on our behalf.
 */
export async function login(credentials: LoginCredentials): Promise<AuthResult> {
  const result = await api.post<AuthResult>('/auth/login', credentials)

  if (result.success && result.data?.accessToken) {
    // Set the token on the API client for subsequent requests
    api.setToken(result.data.accessToken)

    // Update the store with user profile
    const user = result.data.user
    if (user) {
      useGharSeStore.setState({
        isAuthenticated: true,
        role: user.role,
        userId: user.id,
        supabaseUserId: user.supabaseUserId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        areaId: user.areaId,
      })
    }

    return { success: true, accessToken: result.data.accessToken, refreshToken: result.data.refreshToken, user }
  }

  // Login failed – show error
  const errorMsg = result.error || 'Login failed'
  useToastStore.getState().push({
    title: 'Login failed',
    description: errorMsg,
    variant: 'error',
  })

  return { success: false, error: errorMsg }
}

/**
 * Register a new user via Supabase Auth.
 */
export async function signup(data: SignupData): Promise<AuthResult> {
  const result = await api.post<AuthResult>('/auth/signup', data)

  if (result.success && result.data?.accessToken) {
    api.setToken(result.data.accessToken)

    const user = result.data.user
    if (user) {
      useGharSeStore.setState({
        isAuthenticated: true,
        role: user.role,
        userId: user.id,
        supabaseUserId: user.supabaseUserId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        areaId: user.areaId,
      })
    }

    return { success: true, accessToken: result.data.accessToken, refreshToken: result.data.refreshToken, user }
  }

  const errorMsg = result.error || 'Signup failed'
  useToastStore.getState().push({
    title: 'Signup failed',
    description: errorMsg,
    variant: 'error',
  })

  return { success: false, error: errorMsg }
}

/**
 * Log out the current user.
 * Client discards tokens; backend has no session revocation.
 */
export async function logout(): Promise<AuthResult> {
  // Clear the token from the API client
  api.clearToken()

  // Reset auth state in the store
  useGharSeStore.setState({
    isAuthenticated: false,
    role: null,
    userId: null,
    supabaseUserId: null,
    name: null,
    email: null,
    phone: null,
    areaId: null,
  })

  // Show success toast
  useToastStore.getState().push({
    title: 'Logged out successfully',
    variant: 'info',
  })

  return { success: true }
}

/**
 * Refresh the access token using a refresh token.
 * Returns new access token if successful.
 */
export async function refreshToken(refreshToken: string): Promise<AuthResult> {
  const result = await api.post<AuthResult>('/auth/refresh', { refresh_token: refreshToken })

  if (result.success && result.data?.accessToken) {
    api.setToken(result.data.accessToken)
    return { success: true, accessToken: result.data.accessToken }
  }

  return { success: false, error: result.error || 'Token refresh failed' }
}

/**
 * Restore session from Supabase auth.
 * Called on app startup to check if a session exists.
 * 
 * IMPORTANT: This only works if the backend has the Supabase credentials
 * configured and the session was established server-side. If credentials
 * are missing, this will fail gracefully and the user will need to login.
 */
export async function restoreSession(): Promise<AuthResult> {
  // Try to get the current user from the store/backend
  // The backend's /auth/me endpoint (via get_current_user dependency) will
  // verify the token and return the user if authenticated
  try {
    const result = await api.get<AuthResult>('/auth/me')

    if (result.success && result.data?.user) {
      const user = result.data.user
      api.setToken(user.accessToken || '')

      useGharSeStore.setState({
        isAuthenticated: true,
        role: user.role,
        userId: user.id,
        supabaseUserId: user.supabaseUserId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        areaId: user.areaId,
      })

      return { success: true, user }
    }

    // No active session
    api.clearToken()
    return { success: false, error: 'No active session' }
  } catch (error) {
    api.clearToken()
    return { success: false, error: 'Session restore failed' }
  }
}

/**
 * Get the current authenticated user's profile from the backend.
 * Returns user data or null if not authenticated.
 */
export async function getCurrentUser(): Promise<{
  success: boolean
  user?: {
    id: string
    supabaseUserId: string
    name: string
    email: string
    phone?: string
    role: 'CUSTOMER' | 'SELLER' | 'ADMIN'
    areaId?: string
  }
  error?: string
}> {
  const result = await api.get<AuthResult>('/auth/me')

  if (result.success && result.data?.user) {
    return {
      success: true,
      user: {
        id: result.data.user.id,
        supabaseUserId: result.data.user.supabaseUserId,
        name: result.data.user.name,
        email: result.data.user.email,
        phone: result.data.user.phone,
        role: result.data.user.role,
        areaId: result.data.user.areaId,
      },
    }
  }

  return {
    success: false,
    error: result.error || 'Failed to retrieve user profile',
  }
}

/**
 * Check if the current user has a specific role.
 * Important: Never trust a role supplied by the frontend.
 * Always verify via the backend.
 */
export function hasRole(roleToCheck: 'CUSTOMER' | 'SELLER' | 'ADMIN'): boolean {
  const store = useGharSeStore.getState()
  return store.role === roleToCheck
}

/**
 * Check if the current user is a customer.
 */
export function isCustomer(): boolean {
  return hasRole('CUSTOMER')
}

/**
 * Check if the current user is a seller.
 */
export function isSeller(): boolean {
  return hasRole('SELLER')
}

/**
 * Check if the current user is verified (seller with APPROVED status).
 * This requires an additional backend check beyond just the role.
 */
export async function isVerifiedSeller(): Promise<boolean> {
  if (!isSeller()) return false

  try {
    // The require_verified_seller dependency in the backend will validate
    // both the role AND the verification status
    const result = await api.get<{ success: boolean }>('/sellers/me/verified-status')

    if (result.success) {
      return result.data?.success === true
    }
    return false
  } catch (error) {
    console.error('[Auth] Failed to verify seller status:', error)
    return false
  }
}

/**
 * Hook: Use authentication state in functional components.
 * Provides the auth state and login/logout functions.
 */
export function useAuth(): AuthState {
  const store = useGharSeStore.getState()

  return {
    isAuthenticated: store.isAuthenticated,
    role: store.role,
    userId: store.userId,
    supabaseUserId: store.supabaseUserId,
    name: store.name,
    email: store.email,
    phone: store.phone,
    areaId: store.areaId,
    loginLoading: false,
    signupLoading: false,
  }
}

/**
 * Initialize authentication on app startup.
 * Should be called in a useEffect in the root component.
 * 
 * If Supabase credentials are missing, will report that live auth
 * cannot yet be verified and fall back to demo mode.
 */
export async function initializeAuth(): Promise<{
  initialized: boolean
  authenticated: boolean
  message: string
}> {
  // If demo mode is enabled and no credentials are configured,
  // we can still proceed with mock auth state
  if (import.meta.env.VITE_DEMO_MODE === 'true' || !supabaseUrl || !supabaseAnonKey) {
    // Set demo auth state
    useGharSeStore.setState({
      isAuthenticated: true,
      role: 'CUSTOMER',
      userId: 'demo-customer',
      supabaseUserId: 'demo-user',
      name: 'Demo Customer',
      email: 'demo@example.com',
      phone: null,
      areaId: 'Indiranagar',
    })

    return {
      initialized: true,
      authenticated: true,
      message: 'Demo mode – using seed data',
    }
  }

  // Try to restore session from the backend
  const result = await restoreSession()

  if (result.success && result.user) {
    return {
      initialized: true,
      authenticated: true,
      message: 'Session restored successfully',
    }
  }

  // Session restore failed – user needs to login
  // But we still set up the store so login flows work
  useGharSeStore.setState({
    isAuthenticated: false,
    role: null,
    userId: null,
    supabaseUserId: null,
    name: null,
    email: null,
    phone: null,
    areaId: null,
  })

  return {
    initialized: true,
    authenticated: false,
    message: 'No active session – please login',
  }
}