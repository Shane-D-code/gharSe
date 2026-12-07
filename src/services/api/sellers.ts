/**
 * GharSe Sellers API Service
 * 
 * Handles seller profile management, dashboard, demand clusters,
 * and public seller profiles.
 * Seller and verified seller roles where indicated.
 */

import { api, hasRole, isVerifiedSeller } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  SellerProfileResponse,
  SellerPublicProfileResponse,
  SellerDashboardResponse,
  SellerDemandItem,
} from '../types'

/**
 * Get the current seller's profile.
 * Requires verified seller status.
 */
export async function getSellerProfile():
  Promise<ApiResult<SellerProfileResponse>> {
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

  // Additional check: verify seller is approved
  const verifyResult = await isVerifiedSeller()

  if (!verifyResult) {
    return {
      success: false,
      error: new ApiError(
        'Seller profile not verified or not approved',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<SellerProfileResponse>('/sellers/me')
}

/**
 * Update the current seller's profile.
 */
export async function updateSellerProfile(
  request: {
    kitchen_name?: string
    contact?: string
    bio?: string
    area_id?: string
    cuisines?: string[]
    lead_time?: string
    daily_capacity?: number
    delivery_radius_km?: number
    accepting_orders?: boolean
    notifications?: Record<string, boolean>
  },
): Promise<ApiResult<SellerProfileResponse>> {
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

  return api.patch<SellerProfileResponse>('/sellers/me', request)
}

/**
 * Get the current seller's public profile.
 */
export async function getPublicSellerProfile():
  Promise<ApiResult<SellerPublicProfileResponse>> {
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

  return api.get<SellerPublicProfileResponse>('/sellers/me/public')
}

/**
 * Get seller dashboard metrics.
 * Requires verified seller status.
 */
export async function getSellerDashboard():
  Promise<ApiResult<SellerDashboardResponse>> {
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

  return api.get<SellerDashboardResponse>('/sellers/dashboard')
}

/**
 * Get compatible demand clusters for the seller.
 * Requires verified seller status.
 */
export async function getSellerDemand(
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: SellerDemandItem[]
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
    items: SellerDemandItem[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/sellers/demand', params)
}

/**
 * Get public seller profile by ID (no auth required for browsing).
 */
export async function getSellerPublicById(
  sellerId: string,
): Promise<ApiResult<SellerPublicProfileResponse>> {
  return api.get<SellerPublicProfileResponse>(`/sellers/${sellerId}/public`)
}