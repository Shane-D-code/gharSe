/**
 * GharSe Orders API Service
 * 
 * Handles order creation (reservations), order history, status updates,
 * and order cancellation. Customer and seller perspectives.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  Order,
  OrderResponse,
  OrderDetailResponse,
  OrderSellerView,
  OrderStatusUpdate,
  OrderCancelRequest,
} from '../types'

/**
 * Create a new reservation/order.
 * Idempotent via idempotency_key – same key returns existing order.
 */
export async function createOrder(
  request: {
    offerId: string
    quantity: number
    fulfilment: 'delivery' | 'pickup'
    address: string
    notes?: string
    idempotency_key: string
  },
): Promise<ApiResult<OrderDetailResponse>> {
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

  return api.post<OrderDetailResponse>('/orders/', request)
}

/**
 * List the current user's orders.
 */
export async function listMyOrders(
  params?: {
    status_filter?: string
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: OrderResponse[]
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
    items: OrderResponse[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/orders/mine', params)
}

/**
 * Get a specific order detail.
 */
export async function getOrder(
  orderId: string,
): Promise<ApiResult<OrderDetailResponse>> {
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

  return api.get<OrderDetailResponse>(`/orders/${orderId}`)
}

/**
 * Cancel an order.
 * Only allowed while order is in RESERVED, CONFIRMED, or PREPARING state.
 */
export async function cancelOrder(
  orderId: string,
  request?: {
    reason?: string
  },
): Promise<ApiResult<OrderDetailResponse>> {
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

  return api.post<OrderDetailResponse>(`/orders/${orderId}/cancel`, request || {})
}

/**
 * Simulate checkout for an order.
 * No real payment integration – just confirms the order.
 */
export async function simulateCheckout(
  orderId: string,
): Promise<ApiResult<OrderDetailResponse>> {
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

  return api.post<OrderDetailResponse>(`/orders/${orderId}/checkout`, {})
}

/** Seller endpoints */

/**
 * List seller's orders.
 */
export async function listSellerOrders(
  params?: {
    status_filter?: string
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: OrderSellerView[]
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
    items: OrderSellerView[]
    total: number
    page: number
    limit: number
    pages: number
  }>('/orders/seller/me', params)
}

/**
 * Update order status (seller only).
 * Validates status transitions and advances the order.
 */
export async function updateOrderStatus(
  orderId: string,
  request: OrderStatusUpdate,
): Promise<ApiResult<OrderDetailResponse>> {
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

  return api.patch<OrderDetailResponse>(`/orders/${orderId}/status`, request)
}