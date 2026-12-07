/**
 * GharSe Offers API Service
 * 
 * Handles offer submission, browsing, and management.
 * Sellers create offers; customers browse and reserve portions.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  Offer,
  OfferResponse,
  OfferCustomerView,
  OfferSellerView,
  ForecastResponse,
  CapacityUpdateRequest,
} from '../types'

/**
 * Submit a new offer by a verified seller.
 * Validates cluster existence, capacity, and deadline ordering.
 */
export async function submitOffer(
  request: {
    cluster_id?: string
    craving_id?: string
    price_per_portion: number
    portions_total: number
    prep_ready_at: string
    pickup_point?: string
    delivery_eligible?: boolean
    ingredients?: string[]
    allergens?: string[]
    minimum_batch?: number
    reservation_deadline: string
    seller_note?: string
  },
): Promise<ApiResult<OfferResponse>> {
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

  return api.post<OfferResponse>('/offers/', request)
}

/**
 * List offers for a customer with filtering options.
 */
export async function listOffers(
  params?: {
    dish?: string
    cuisine?: string
    day?: string
    time_window?: string
    budget_min?: number
    budget_max?: number
    kind?: string
    sort?: string
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: OfferCustomerView[]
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
    items: OfferCustomerView[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/offers/', params)
}

/**
 * Get a specific offer detail.
 */
export async function getOffer(
  offerId: string,
): Promise<ApiResult<OfferResponse>> {
  if (!hasRole('USER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Authentication required',
        'AUTHENTICATION_ERROR',
        401,
      ),
    }
  }

  return api.get<OfferResponse>(`/offers/${offerId}`)
}

/**
 * Update an offer (only owner can update, and only in certain states).
 */
export async function updateOffer(
  offerId: string,
  request: {
    price_per_portion?: number
    portions_total?: number
    prep_ready_at?: string
    pickup_point?: string
    delivery_eligible?: boolean
    ingredients?: string[]
    allergens?: string[]
    minimum_batch?: number
    reservation_deadline?: string
    seller_note?: string
    status?: string
  },
): Promise<ApiResult<OfferResponse>> {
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

  return api.patch<OfferResponse>(`/offers/${offerId}`, request)
}

/**
 * Update offer capacity (portions total).
 * Cannot reduce capacity below reserved portions.
 * Cannot exceed seller's daily capacity.
 */
export async function updateOfferCapacity(
  offerId: string,
  request: {
    portions_total: number
  },
): Promise<ApiResult<OfferResponse>> {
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

  return api.patch<OfferResponse>(`/offers/${offerId}/capacity`, request)
}

/**
 * Update offer status.
 * Valid transitions depend on current status.
 */
export async function updateOfferStatus(
  offerId: string,
  status: 'OPEN' | 'ACCEPTED' | 'BATCH_CONFIRMED' | 'FULFILLED' | 'WITHDRAWN' | 'CANCELLED',
): Promise<ApiResult<OfferResponse>> {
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

  return api.patch<OfferResponse>(`/offers/${offerId}/status?status=${status}`, {})
}

/**
 * Withdraw an offer.
 * Cannot withdraw if there are active reservations.
 */
export async function withdrawOffer(
  offerId: string,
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

  return api.delete<void>(`/offers/${offerId}`)
}

/**
 * Get the seller's own offers.
 */
export async function listMyOffers(
  params?: {
    status_filter?: string
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: OfferSellerView[]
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
    items: OfferSellerView[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/offers/seller/me', params)
}

/**
 * Forecast for an offer (seller view).
 */
export async function getOfferForecast(
  offerId: string,
): Promise<ApiResult<{
  confirmed_portions: number
  suggested_qty: number
  suggested_min: number
  suggested_max: number
  buffer: number
  fill_rate: number
  ingredients: string[]
  prep_checklist: string[]
  packaging_checklist: string[]
  schedule: string[]
  risk_label: string
  explanation: string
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
    confirmed_portions: number
    suggested_qty: number
    suggested_min: number
    suggested_max: number
    buffer: number
    fill_rate: number
    ingredients: string[]
    prep_checklist: string[]
    packaging_checklist: string[]
    schedule: string[]
    risk_label: string
    explanation: string
  }>(`/offers/${offerId}/forecast`)
}

/**
 * Recalculate forecast for an offer.
 */
export async function recalculateOfferForecast(
  offerId: string,
): Promise<ApiResult<{
  confirmed_portions: number
  suggested_qty: number
  suggested_min: number
  suggested_max: number
  buffer: number
  fill_rate: number
  ingredients: string[]
  prep_checklist: string[]
  packaging_checklist: string[]
  schedule: string[]
  risk_label: string
  explanation: string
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

  return api.post<{
    confirmed_portions: number
    suggested_qty: number
    suggested_min: number
    suggested_max: number
    buffer: number
    fill_rate: number
    ingredients: string[]
    prep_checklist: string[]
    packaging_checklist: string[]
    schedule: string[]
    risk_label: string
    explanation: string
  }>(`/offers/${offerId}/forecast/recalculate`, {})
}

/**
 * Confirm a batch plan.
 */
export async function confirmBatch(
  batchId: string,
  request: {
    quantity: number
  },
): Promise<ApiResult<{
  id: string
  dish: string
  image: string
  day: string
  time: string
  confirmedPortions: number
  suggestedQty: number
  finalQty: number
  status: string
  ingredients: string[]
  createdAt: string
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

  return api.post<{
    id: string
    dish: string
    image: string
    day: string
    time: string
    confirmedPortions: number
    suggestedQty: number
    finalQty: number
    status: string
    ingredients: string[]
    createdAt: string
  }>(`/batches/${batchId}/confirm`, request)
}