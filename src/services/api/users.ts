/**
 * GharSe Users API Service
 * 
 * Handles user profile management, addresses, taste memory, and areas.
 * All endpoints require authentication (customer or admin role).
 */

import { api, hasRole } from '../services/api/auth'
import { ApiResult } from '../services/api/client'
import type {
  CustomerProfile,
  SavedAddress,
  TasteMemory,
  AreaResponse,
  UserResponse,
  UpdateProfileRequest,
  TasteMemoryUpdate,
  CustomerProfileResponse,
} from '../types'

/**
 * Get the current user's profile.
 */
export async function getCurrentUserProfile(
  ): Promise<ApiResult<UserResponse>> {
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

  return api.get<UserResponse>('/users/me')
}

/**
 * Update the current user's profile.
 */
export async function updateProfile(
  request: UpdateProfileRequest,
): Promise<ApiResult<UserResponse>> {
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

  return api.patch<UserResponse>('/users/me', request)
}

/**
 * List user addresses.
 * Customer-only endpoint.
 */
export async function listAddresses(): Promise<ApiResult<SavedAddress[]>> {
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

  return api.get<SavedAddress[]>('/users/me/addresses')
}

/**
 * Add a new address.
 */
export async function addAddress(
  address: {
    label: string
    line: string
    area: string
    isDefault?: boolean
  },
): Promise<ApiResult<SavedAddress>> {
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

  return api.post<SavedAddress>('/users/me/addresses', address)
}

/**
 * Update an existing address.
 */
export async function updateAddress(
  addressId: string,
  update: {
    label?: string
    line?: string
    area?: string
    isDefault?: boolean
  },
): Promise<ApiResult<SavedAddress>> {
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

  return api.patch<SavedAddress>(`/users/me/addresses/${addressId}`, update)
}

/**
 * Delete an address.
 */
export async function deleteAddress(
  addressId: string,
): Promise<ApiResult<void>> {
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

  return api.delete<void>(`/users/me/addresses/${addressId}`)
}

/**
 * Get user's taste memory.
 */
export async function getTasteMemory(): Promise<ApiResult<TasteMemory>> {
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

  return api.get<TasteMemory>('/users/me/taste-memory')
}

/**
 * Update user's taste memory.
 */
export async function updateTasteMemory(
  request: TasteMemoryUpdate,
): Promise<ApiResult<TasteMemory>> {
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

  return api.patch<TasteMemory>('/users/me/taste-memory', request)
}

/**
 * List available areas.
 * Public endpoint – no authentication required.
 */
export async function listAreas(): Promise<ApiResult<AreaResponse[]>> {
  return api.get<AreaResponse[]>('/users/areas')
}

/**
 * Get full customer profile for the Profile page.
 */
export async function getCustomerProfile(): Promise<ApiResult<CustomerProfileResponse>> {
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

  return api.get<CustomerProfileResponse>('/users/me/profile')
}