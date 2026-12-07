/**
 * GharSe Batches API Service
 * 
 * Handles batch planning, forecast generation, and batch confirmation
 * for sellers. Forecasts are calculated based on current reservations
 * and historical patterns.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  BatchPlanResponse,
  BatchRecommendationResponse,
  BatchConfirmRequest,
} from '../types'

/**
 * List the seller's batch plans (forecasts).
 * Shows confirmed portions vs suggested quantities.
 */
export async function listMyBatches():
  Promise<ApiResult<BatchPlanResponse[]>> {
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

  return api.get<BatchPlanResponse[]>('/batches/seller/me')
}

/**
 * Get forecast for a specific offer.
 * If no forecast exists, it is calculated on demand.
 */
export async function getOfferForecast(
  offerId: string,
): Promise<ApiResult<BatchRecommendationResponse>> {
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

  return api.get<BatchRecommendationResponse>(`/offers/${offerId}/forecast`)
}

/**
 * Recalculate forecast for an offer.
 * Recalculates based on current reservations.
 */
export async function recalculateOfferForecast(
  offerId: string,
): Promise<ApiResult<BatchRecommendationResponse>> {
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

  return api.post<BatchRecommendationResponse>(`/offers/${offerId}/forecast/recalculate`, {})
}

/**
 * Confirm a batch quantity.
 * Sets the accepted_quantity on the forecast.
 * Quantity must be >= confirmed reservations and <= daily capacity.
 */
export async function confirmBatchQuantity(
  batchId: string,
  request: {
    quantity: number
  },
): Promise<ApiResult<BatchPlanResponse>> {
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

  return api.post<BatchPlanResponse>(`/batches/${batchId}/confirm`, request)
}