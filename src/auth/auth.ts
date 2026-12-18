import { createContext, useContext } from 'react'
import type { CurrentUser } from '../types/api'

export interface Auth {
  user: CurrentUser
  isAdmin: boolean
  logout: () => void
}

export const AuthContext = createContext<Auth | null>(null)

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth needs AuthGate')
  return auth
}
