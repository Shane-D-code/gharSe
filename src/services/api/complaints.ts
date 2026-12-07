/**
 * GharSe Complaints API Service
 * 
 * Handles complaint submission for orders and complaint management.
 * Customers can submit complaints; admins can list and resolve all complaints.
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'

/**
 * Create a complaint for an order.
 * Customer submits a complaint about a specific order.
 * Critical severity flags the seller as suspended.
 */
export async function createComplaint(
  orderId: string,
  complaintType: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM',
  description?: string,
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

  return api.post<{ id: string; message: string }>('/complaints/', {
    order_id: orderId,
    complaint_type: complaintType,
    severity,
    description: description || '',
  })
}

/**
 * List the current user's complaints.
 */
export async function listMyComplaints(
  params?: {
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: Array<{
    id: string
    order_id: string
    complaint_type: string
    severity: string
    description: string
    status: string
    resolution?: string
    created_at: string
  }>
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
    items: Array<{
      id: string
      order_id: string
      complaint_type: string
      severity: string
      description: string
      status: string
      resolution?: string
      created_at: string
    }>
    total: number
    page: number
    limit: number
    pages: number
  }>('/complaints/mine', params)
}

/**
 * List all complaints (admin only).
 */
export async function listAllComplaints(
  params?: {
    status_filter?: string
    limit?: number
    offset?: number
  },
): Promise<ApiResult<{
  items: Array<{
    id: string
    order_id: string
    customer_name: string
    seller_name: string
    complaint_type: string
    severity: string
    description: string
    status: string
    resolution?: string
    created_at: string
  }>
  total: number
  page: number
  limit: number
  pages: number
}>> {
  if (!hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Admin access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.get<{
    items: Array<{
      id: string
      order_id: string
      customer_name: string
      seller_name: string
      complaint_type: string
      severity: string
      description: string
      status: string
      resolution?: string
      created_at: string
    }>
    total: number
    page: number
    limit: number
    pages: number
  }>('/complaints/admin/list', params)
}

/**
 * Update complaint status (admin only).
 * Valid statuses: IN_REVIEW, RESOLVED, REJECTED
 */
export async function updateComplaintStatus(
  complaintId: string,
  status: 'IN_REVIEW' | 'RESOLVED' | 'REJECTED',
  resolution?: string,
): Promise<ApiResult<{ id: string; message: string }>> {
  if (!hasRole('ADMIN')) {
    return {
      success: false,
      error: new ApiError(
        'Admin access required',
        'AUTHORIZATION_ERROR',
        403,
      ),
    }
  }

  return api.patch<{ id: string; message: string }>(`/complaints/${complaint_id}`, {
    status,
    resolution: resolution || '',
  })
}