/**
 * GharSe Listings (Menu) API Service
 * 
 * Handles seller menu items (listings). Sellers can create, edit,
 * publish, pause, and close menu items.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  ListingResponse,
  ListingCreate,
  ListingUpdate,
} from '../types'

/**
 * Create a new menu listing.
 * Requires verified seller status.
 */
export async function createListing(
  request: ListingCreate,
): Promise<ApiResult<ListingResponse>> {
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

  return api.post<ListingResponse>('/listings/', request)
}

/**
 * List the seller's menu items.
 * Supports filtering by active status.
 */
export async function listSellerListings(
  params?: {
    active?: boolean
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: ListingResponse[]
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
    items: ListingResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/listings/', params)
}

/**
 * Get a specific listing detail.
 */
export async function getListing(
  listingId: string,
): Promise<ApiResult<ListingResponse>> {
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

  return api.get<ListingResponse>(`/listings/${listingId}`)
}

/**
 * Update a listing.
 * Seller can update price, description, availability, etc.
 */
export async function updateListing(
  listingId: string,
  request: ListingUpdate,
): Promise<ApiResult<ListingResponse>> {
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

  return api.patch<ListingResponse>(`/listings/${listingId}`, request)
}

/**
 * Delete a listing.
 */
export async function deleteListing(
  listingId: string,
): Promise<ApiResult<void>> {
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

  return api.delete<void>(`/listings/${listingId}`)
}