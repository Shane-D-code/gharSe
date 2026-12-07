/**
 * GharSe Reviews API Service
 * 
 * Handles review creation for fulfilled orders and seller review listings.
 * Customers can only review orders that have been fulfilled.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  // Review schemas are returned as generic objects from the backend
} from '../types'

/**
 * Create a review for a fulfilled order.
 * Only available after order status is FULFILLED.
 * Rating must be between 1 and 5.
 */
export async function createReview(
  orderId: string,
  rating: number,
  tags?: string[],
  reviewText?: string,
): Promise<ApiResult<{ id: string; message: string }>> {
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

  return api.post<{ id: string; message: string }>('/reviews/', {
    order_id: orderId,
    rating,
    tags: tags || [],
    review_text: reviewText || '',
  })
}

/**
 * Get reviews for a seller.
 * Public endpoint – no authentication required for browsing.
 */
export async function getSellerReviews(
  sellerId: string,
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: Array<{
    id: string
    rating: number
    tags: string[]
    review_text: string
    created_at: string
  }>
  total: number
  page: number
  limit: number
  pages: number
}>> {
  return api.get<{
    items: Array<{
      id: string
      rating: number
      tags: string[]
      review_text: string
      created_at: string
    }>
    total: number
    page: number
    limit: number
    pages: number
  }>(`/reviews/seller/${sellerId}`, params)
}