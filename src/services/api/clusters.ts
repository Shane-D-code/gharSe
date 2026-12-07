/**
 * GharSe Clusters (Demand Circles) API Service
 * 
 * Handles demand cluster listing, joining, leaving, and details.
 * Customer endpoints for browsing and joining clusters.
 * Seller endpoints for viewing compatible demand.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  ClusterResponse,
  ClusterDetailResponse,
  ClusterSellerViewResponse,
} from '../types'

/**
 * List demand clusters with filtering options.
 * Customer-only endpoint. Supports pagination and various filters.
 */
export async function listClusters(
  params?: {
    area_id?: string
    dish_id?: string
    cuisine?: string
    date_from?: string
    time_window?: string
    budget_min?: number
    budget_max?: number
    radius_km?: number
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: ClusterResponse[]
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
    items: ClusterResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/clusters/', params)
}

/**
 * Join a demand cluster.
 * Customer joins a cluster that matches their craving.
 * This updates the cluster's customer_count and total_portions,
 * and marks the craving as CLUSTERED.
 */
export async function joinCluster(
  clusterId: string,
): Promise<ApiResult<ClusterResponse>> {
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

  return api.post<ClusterResponse>(`/clusters/${clusterId}/join`, {})
}

/**
 * Leave a demand cluster.
 * Customer leaves a cluster they've previously joined.
 */
export async function leaveCluster(
  clusterId: string,
): Promise<ApiResult<ClusterResponse>> {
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

  return api.post<ClusterResponse>(`/clusters/${clusterId}/leave`, {})
}

/**
 * Get cluster detail for a specific cluster.
 * Includes member information and joinship status.
 */
export async function getClusterDetail(
  clusterId: string,
): Promise<ApiResult<ClusterDetailResponse>> {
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

  return api.get<ClusterDetailResponse>(`/clusters/${clusterId}`)
}

/**
 * Get offers submitted for a cluster (customer view).
 */
export async function getClusterOffers(
  clusterId: string,
): Promise<ApiResult<any[]>> {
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

  return api.get<any[]>(`/clusters/${clusterId}/offers`)
}

/**
 * Get ranked demand clusters for a verified seller.
 */
export async function getSellerDemand(
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: ClusterSellerViewResponse[]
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
    items: ClusterSellerViewResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/clusters/seller/demand', params)
}