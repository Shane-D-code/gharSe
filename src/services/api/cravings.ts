/**
 * GharSe Cravings API Service
 * 
 * Handles craving parsing, creation, listing, and updates.
 * Customer-only endpoints. Craving parsing is an AI/LLM operation
 * that does not save to the database until the user confirms.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  Craving,
  CravingParseResponse,
  CravingCreate,
  CravingUpdate,
  CravingResponse,
  CravingTrendingResponse,
} from '../types'

/**
 * Parse natural language craving text without saving to the database.
 * The backend uses LLM/AI to extract structured data from the raw text.
 */
export async function parseCraving(
  rawText: string,
  timezone: string = 'Asia/Kolkata',
): Promise<ApiResult<CravingParseResponse>> {
  return api.post<CravingParseResponse>('/cravings/parse', {
    raw_text: rawText,
    timezone,
  })
}

/**
 * Create a craving after user confirmation of AI-parsed results.
 * This saves the craving to the database and creates/joins a demand circle.
 */
export async function createCraving(
  request: CravingCreate,
): Promise<ApiResult<CravingResponse>> {
  if (!hasRole('CUSTOMER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Customer access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.post<CravingResponse>('/cravings/', request)
}

/**
 * List the current user's cravings.
 */
export async function listMyCravings(
  params?: {
    status_filter?: string
    limit?: number
  },
): Promise<ApiResult<{
  items: CravingResponse[]
  total: number
  page: number
  limit: number
  pages: number
}>> {
  if (!hasRole('CUSTOMER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Customer access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<{
    items: CravingResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/cravings/mine', params)
}

/**
 * Get a specific craving by ID (ownership verified).
 */
export async function getCraving(
  cravingId: string,
): Promise<ApiResult<CravingResponse>> {
  if (!hasRole('CUSTOMER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Customer access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<CravingResponse>(`/cravings/${cravingId}`)
}

/**
 * Update a craving (only allowed in certain states: DRAFT or POSTED).
 */
export async function updateCraving(
  cravingId: string,
  request: CravingUpdate,
): Promise<ApiResult<CravingResponse>> {
  if (!hasRole('CUSTOMER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Customer access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.patch<CravingResponse>(`/cravings/${cravingId}`, request)
}

/**
 * Cancel a craving.
 */
export async function cancelCraving(
  cravingId: string,
): Promise<ApiResult<void>> {
  if (!hasRole('CUSTOMER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Customer access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.delete<void>(`/cravings/${cravingId}`)
}

/**
 * Get trending cravings (anonymized, no auth required).
 */
export async function getTrendingCravings(
  limit: number = 10,
): Promise<ApiResult<CravingTrendingResponse[]>> {
  return api.get<CravingTrendingResponse[]>(`/cravings/trending?limit=${limit}`)
}