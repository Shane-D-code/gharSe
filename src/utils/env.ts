/**
 * Environment variable utilities for the GharSe frontend.
 * 
 * Reads from VITE_ prefixed environment variables via Vite's `import.meta.env`.
 * Provides typed access to configuration values with fallback defaults.
 */

// API base URL configured via VITE_API_BASE_URL
// Defaults to development backend URL
export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Supabase configuration
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Feature flags
export const demoMode = import.meta.env.VITE_DEMO_MODE !== 'false'

// Analytics
export const enableTracing = import.meta.env.VITE_ENABLE_TRACING === 'true'

// Validate critical credentials at runtime
if (!import.meta.env.VITE_API_BASE_URL) {
  console.warn('[GharSe] VITE_API_BASE_URL not set – using default: http://localhost:8000')
}

if (!import.meta.env.VITE_SUPABASE_URL) {
  console.warn('[GharSe] VITE_SUPABASE_URL not set – authentication will not work')
}

if (!import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn('[GharSe] VITE_SUPABASE_ANON_KEY not set – authentication will not work')
}