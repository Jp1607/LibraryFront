import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, type ReactNode } from 'react'
import { api, ApiError, SESSION_LOST } from '../api/requests'
import { useFeedback } from '../components/feedback/feedback'
import LErrorState from '../components/states/LErrorState'
import LoginPage from '../pages/auth/LoginPage'
import ForcedPasswordPage from '../pages/auth/ForcedPasswordPage'
import type { CurrentUser } from '../types/api'
import { AuthContext } from './auth'

const ME = ['me']

/** Shows the app to whoever is logged in and the login form to everybody else, keeping the address. */
export default function AuthGate({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { notify } = useFeedback()
  const me = useQuery({
    queryKey: ME,
    queryFn: () => api.get<CurrentUser>('/auth/me').catch(error => {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }),
    staleTime: Infinity,
  })
  const user = me.data

  useEffect(() => {
    const onLost = (event: Event) => {
      const error = (event as CustomEvent<ApiError>).detail
      if (error.code === 'PASSWORD_CHANGE_REQUIRED') {
        void queryClient.invalidateQueries({ queryKey: ME })
      } else if (queryClient.getQueryData(ME)) {
        queryClient.setQueryData(ME, null)
        notify('Sua sessão terminou. Entre novamente para continuar.', 'warning')
      }
    }
    window.addEventListener(SESSION_LOST, onLost)
    return () => window.removeEventListener(SESSION_LOST, onLost)
  }, [queryClient, notify])

  const auth = useMemo(() => user && {
    user,
    isAdmin: user.role === 'ADMIN',
    logout: () => {
      void api.post('/auth/logout').catch(() => undefined).finally(() => {
        queryClient.removeQueries({ predicate: query => query.queryKey[0] !== ME[0] }) // nothing stays for the next person
        queryClient.setQueryData(ME, null)
      })
    },
  }, [user, queryClient])

  const enter = (entered: CurrentUser) => {
    queryClient.setQueryData(ME, entered)
  }

  if (me.isPending) {
    return <Box sx={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}><CircularProgress aria-label="Carregando" /></Box>
  }
  if (me.isError) {
    return <Box sx={{ p: 4 }}><LErrorState error={me.error} onRetry={() => void me.refetch()} /></Box>
  }
  if (!auth) return <LoginPage onLogin={enter} />
  return (
    <AuthContext.Provider value={auth}>
      {auth.user.mustChangePassword ? <ForcedPasswordPage onChanged={enter} /> : children}
    </AuthContext.Provider>
  )
}
