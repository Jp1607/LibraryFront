import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useFeedback } from '../components/feedback/feedback'
import type { ApiError } from './requests'

interface Options<Output, Input> {
  success?: string | ((output: Output, input: Input) => string)
  onSuccess?: (output: Output, input: Input) => void
  /** Return true when the screen already shows the problem itself. */
  onError?: (error: ApiError) => boolean | void
}

/**
 * A change on the server. Everything on screen may depend on it (counts, queues, history), so every query is
 * refreshed, and the result is announced.
 */
export function useAction<Output, Input = void>(run: (input: Input) => Promise<Output>, options: Options<Output, Input> = {}) {
  const queryClient = useQueryClient()
  const { notify } = useFeedback()
  return useMutation<Output, ApiError, Input>({
    mutationFn: run,
    onSuccess: (output, input) => {
      void queryClient.invalidateQueries()
      if (options.success) notify(typeof options.success === 'string' ? options.success : options.success(output, input))
      options.onSuccess?.(output, input)
    },
    onError: error => {
      if (!options.onError?.(error)) notify(error.message, 'error')
    },
  })
}
