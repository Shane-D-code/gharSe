/**
 * GharSe Notifications API Service
 * 
 * Handles notification fetching and marking as read.
 * Notifications include orders, cravings, payouts, and system updates.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'

/**
 * Fetch notifications for the current user.
 * Supports pagination and unread count tracking.
 */
export async function fetchNotifications(
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: Array<{
    id: string
    title: string
    body: string
    time: string
    read: boolean
    kind: 'order' | 'craving' | 'payout' | 'system'
  }>
  total: number
  page: number
  limit: number
  pages: number
}>> {
  if (!hasRole('CUSTOMER') && !hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Authentication required',
        'AUTHENTICATION_ERROR',
        401,
      ),
    }
  }

  return api.get<{
    items: Array<{
      id: string
      title: string
      body: string
      time: string
      read: boolean
      kind: 'order' | 'craving' | 'payout' | 'system'
    }>
    total: number
    page: number
    limit: number
    pages: number
  }>('/notifications/', params)
}

/**
 * Get unread notification count for the current user.
 */
export async function getUnreadCount(): Promise<ApiResult<{
  count: number
}>> {
  if (!hasRole('CUSTOMER') && !hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Authentication required',
        'AUTHENTICATION_ERROR',
        401,
      ),
    }
  }

  return api.get<{ count: number }>('/notifications/unread-count')
}

/**
 * Mark a specific notification as read.
 */
export async function markNotificationRead(
  notificationId: string,
): Promise<ApiResult<void>> {
  if (!hasRole('CUSTOMER') && !hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Authentication required',
        'AUTHENTICATION_ERROR',
        401,
      ),
    }
  }

  return api.patch<void>(`/notifications/${notificationId}/read`, {})
}

/**
 * Mark all notifications as read for the current user.
 */
export async function markAllNotificationsRead(): Promise<ApiResult<void>> {
  if (!hasRole('CUSTOMER') && !hasRole('SELLER') && !hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Authentication required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.post<void>('/notifications/read-all', {})
}