/**
 * GharSe API Client
 * 
 * Reusable typed API client using fetch with centralized error handling,
 * authentication token attachment, and consistent base URL configuration.
 * 
 * All TanStack Query hooks should use this client for backend communication.
 */

import { apiBaseUrl } from '../utils/env'

/**
 * Base API response wrapper shape returned from the backend.
 * Matches the `{ success, data, message, error }` pattern used by the FastAPI backend.
 */
export interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: {
    code: string
    message: string
    details?: Record<string, any>
  }
}

/**
 * Error object returned from the API client.
 */
export class ApiError extends Error {
  code: string
  status: number
  details?: Record<string, any>

  constructor(message: string, code: string, status: number, details?: Record<string, any>) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

/**
 * Result of an API call, containing either data or error.
 */
export type ApiResult<T> = {
  success: true
  data: T
} | {
  success: false
  error: ApiError
}

/**
 * Configuration for the API client.
 */
export interface ApiClientConfig {
  baseUrl?: string
  withCredentials?: boolean
  timeout?: number
}

/**
 * Primary API client class.
 * Handles request construction, authentication, and error normalization.
 */
export class ApiClient {
  private baseUrl: string
  private token: string | null = null
  private timeout: number
  private AbortController?: AbortController

  constructor(config: ApiClientConfig = {}) {
    this.baseUrl = config.baseUrl || apiBaseUrl
    this.timeout = config.timeout || 15000
  }

  /**
   * Set the authentication token for subsequent requests.
   * Tokens are Supabase JWT access tokens.
   */
  setToken(token: string | null) {
    this.token = token
  }

  /**
   * Clear the authentication token.
   */
  clearToken() {
    this.token = null
  }

  /**
   * Build request headers, including auth token and content type.
   */
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`
    }

    return headers
  }

  /**
   * Request wrapper with error handling, timeout, and abort support.
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    signal?: AbortSignal
  ): Promise<ApiResult<T>> {
    const url = `${this.baseUrl}/api/v1${endpoint}`

    const fetchOptions: RequestInit = {
      ...options,
      headers: this.getHeaders(),
      ...(signal ? { signal } : {}),
    }

    // Add timeout
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), this.timeout)
    })

    try {
      const response = await fetch(url, fetchOptions)
      const responseBody = await response.json()

      // Handle authentication errors
      if (response.status === 401) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Authentication failed',
            'AUTHENTICATION_ERROR',
            401,
            responseBody.error?.details,
          ),
        }
      }

      // Handle authorization errors
      if (response.status === 403) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Permission denied',
            'AUTHORIZATION_ERROR',
            403,
            responseBody.error?.details,
          ),
        }
      }

      // Handle not found
      if (response.status === 404) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Resource not found',
            'NOT_FOUND',
            404,
            responseBody.error?.details,
          ),
        }
      }

      // Handle conflict (e.g., duplicate idempotency key)
      if (response.status === 409) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Conflict',
            'CONFLICT',
            409,
            responseBody.error?.details,
          ),
        }
      }

      // Handle unprocessable entity
      if (response.status === 422) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Validation failed',
            'VALIDATION_ERROR',
            422,
            responseBody.error?.details,
          ),
        }
      }

      // Handle server errors
      if (response.status >= 500) {
        return {
          success: false,
          error: new ApiError(
            responseBody.error?.message || 'Internal server error',
            'INTERNAL_ERROR',
            response.status,
            responseBody.error?.details,
          ),
        }
      }

      // Success status (200, 201)
      return {
        success: true,
        data: responseBody as T,
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }

      if (error instanceof DOMException && error.name === 'AbortError') {
        return {
          success: false,
          error: new ApiError(
            'Request aborted',
            'NETWORK_ERROR',
            0,
          ),
        }
      }

      if (error instanceof Error && error.message === 'Request timeout') {
        return {
          success: false,
          error: new ApiError(
            'Request timed out',
            'NETWORK_ERROR',
            0,
          ),
        }
      }

      // Generic network error
      return {
        success: false,
        error: new ApiError(
          error instanceof Error ? error.message : 'Network error',
          'NETWORK_ERROR',
          0,
        ),
      }
    }
  }

  /**
   * GET request.
   */
  get<T>(endpoint: string, params?: Record<string, string>, signal?: AbortSignal): Promise<ApiResult<T>> {
    const queryString = params
      ? '?' + new URLSearchParams(params).toString()
      : ''
    return this.request<T>(`${endpoint}${queryString}`, { method: 'GET' }, signal)
  }

  /**
   * POST request.
   */
  post<T>(endpoint: string, body?: unknown, signal?: AbortSignal): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }, signal)
  }

  /**
   * PUT request.
   */
  put<T>(endpoint: string, body?: unknown, signal?: AbortSignal): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }, signal)
  }

  /**
   * PATCH request.
   */
  patch<T>(endpoint: string, body?: unknown, signal?: AbortSignal): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }, signal)
  }

  /**
   * DELETE request.
   */
  delete<T>(endpoint: string, signal?: AbortSignal): Promise<ApiResult<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' }, signal)
  }
}

/**
 * Singleton instance of the API client.
 * Import { api } from '../services/api/client' and use api.* methods.
 * Token management (setToken/clearToken) should be handled by auth service.
 */
export const api = new ApiClient()

/**
 * Convenience re-export for type imports.
 */
export type { ApiResponse, ApiResult, ApiClient, ApiError }