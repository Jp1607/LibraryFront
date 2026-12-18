import { createContext, useContext } from 'react'

export type Severity = 'success' | 'info' | 'warning' | 'error'

export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel: string
  danger?: boolean
}

export interface Feedback {
  notify: (message: string, severity?: Severity) => void
  /** Resolves to true when the person confirms. */
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

export const FeedbackContext = createContext<Feedback | null>(null)

export function useFeedback() {
  const feedback = useContext(FeedbackContext)
  if (!feedback) throw new Error('useFeedback needs FeedbackProvider')
  return feedback
}
