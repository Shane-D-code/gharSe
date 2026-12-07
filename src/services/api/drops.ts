/**
 * GharSe Food Drops API Service
 * 
 * Handles food drop creation, publishing, and management.
 * Food drops are time-bounded offerings with preorder deadlines.
 * Sellers can create, edit, toggle active/pause, and close drops.
 * Customers can browse active food drops.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  FoodDropResponse,
  FoodDropCreate,
  FoodDropUpdate,
  FoodDropCustomerView,
} from '../types'

/**
 * Create a new food drop.
 * Requires verified seller status. Associates with a menu listing optionally.
 */
export async function createFoodDrop(
  request: FoodDropCreate,
): Promise<ApiResult<FoodDropResponse>> {
  if (!hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Seller access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.post<FoodDropResponse>('/drops/', request)
}

/**
 * List the seller's food drops.
 * Supports filtering by active status.
 */
export async function listSellerDrops(
  params?: {
    active?: boolean
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: FoodDropResponse[]
  total: number
  page: number
  limit: number
  pages: number
}>> {
  if (!hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Seller access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<{
    items: FoodDropResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/drops/', params)
}

/**
 * Get a specific food drop detail.
 */
export async function getFoodDrop(
  dropId: string,
): Promise<ApiResult<FoodDropResponse>> {
  if (!hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Seller access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<FoodDropResponse>(`/drops/${dropId}`)
}

/**
 * Update a food drop.
 * Seller can update price, quantity, deadline, fulfillment, etc.
 */
export async function updateFoodDrop(
  dropId: string,
  request: FoodDropUpdate,
): Promise<ApiResult<FoodDropResponse>> {
  if (!hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Seller access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.patch<FoodDropResponse>(`/drops/${dropId}`, request)
}

/**
 * Toggle food drop active status.
 * Active drops are visible to customers; inactive/paused drops are hidden.
 */
export async function toggleFoodDrop(
  dropId: string,
): Promise<ApiResult<FoodDropResponse>> {
  if (!hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Seller access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.post<FoodDropResponse>(`/drops/${dropId}/toggle`, {})
}

/**
 * List active food drops for customers.
 * Public endpoint – shows only active, non-expired drops.
 */
export async function listActiveFoodDrops(
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: FoodDropCustomerView[]
  total: number
  page: number
  limit: number
  pages: number
}>> {
  return api.get<{
    items: FoodDropCustomerView[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/drops/customer/list', params)
}