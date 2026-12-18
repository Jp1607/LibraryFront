import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './requests'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        // Only a network or server failure is worth a second try.
        retry: (count, error) => count < 1 && !(error instanceof ApiError && error.status > 0 && error.status < 500),
      },
    },
  })
}
