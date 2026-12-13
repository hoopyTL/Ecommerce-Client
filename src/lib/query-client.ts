import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

const NON_RETRY_STATUS = new Set([400, 401, 403, 404, 422])

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (isAxiosError(error) && error.response && NON_RETRY_STATUS.has(error.response.status)) {
          return false
        }
        return failureCount < 1
      },
    },
    mutations: {
      retry: false,
    },
  },
})
