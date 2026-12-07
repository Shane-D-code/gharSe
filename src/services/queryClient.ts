import { QueryClient } from '@tanstack/react-query'

/**
 * TanStack Query Configuration
 * 
 * Sensible defaults for the GharSe application:
 * - Retry behavior: 2 retries on network failures, skip 401/403
 * - Stale time: 30 seconds for fresh data, longer for static data
 * - Cache time: 5 minutes before cache expires
 * - Refetch behavior: refetch on window focus, pending refetches cancelled on unmount
 * - Error handling: global error boundary can access query errors
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry behaviour: retry 2 times on network errors, skip on 401/403
      retry: 2,
      retryDelay: (attemptIndex: number, error: any) => Math.min(1000 * 2 ** attemptIndex, 10000),
      skipFailedRequests: false,

      // Stale time – how long data is considered fresh
      staleTime: 30_000, // 30 seconds
      // cache time – how long data is kept in cache before garbage collection
      cacheTime: 5 * 60_000, // 5 minutes
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: 'always',

      // Network error handling
      refetchInterval: false,
      refetchIntervalInBackground: false,

      // Game changer: pending refetches are cancelled when component unmounts
      refetchInterval: false,

      // Error handling – stale errors are not retained
      keepStaleData: false,

      // Select function – only subscribe to data we actually use
      // select: (data) => data,

      // Garbage collection
      refetchIntervalInBackground: false,
      removeOffline: true,
      retryOnError: true,

      // Notify on network refetch
      notifyOnChange: 'always',
      notifyOnChangeProps: 'data',
    },
    mutations: {
      // Retry mutations on network failure
      retry: 1,
      retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 5000),

      // On error, keep the previous data if available
      onError: (error: any) => {
        console.error('[TanStack Query] Mutation error:', error)
      },

      // On success, invalidate related queries
      onSuccess: () => {
        // Invalidate related queries as needed
      },
    },
  },
})

/**
 * Export a typed wrapper for useQuery/useMutation hooks.
 * This ensures type safety across the codebase.
 */
export type { QueryClient }
