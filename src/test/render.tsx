import { ThemeProvider } from '@mui/material/styles'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { AuthContext } from '../auth/auth'
import FeedbackProvider from '../components/feedback/FeedbackProvider'
import { theme } from '../styles/theme'
import { LIBRARIAN } from './fixtures'

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="location">{pathname + search}</p>
}

/** A screen with everything the app gives it; any navigation away ends on a page that shows the new address. */
export function renderAt(ui: ReactNode, { path, route = path }: { path: string; route?: string }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <FeedbackProvider>
          <MemoryRouter initialEntries={[route]}>
            <AuthContext.Provider value={{ user: LIBRARIAN, isAdmin: false, logout: () => undefined }}>
              <Routes>
                <Route path={path} element={ui} />
                <Route path="*" element={<Where />} />
              </Routes>
            </AuthContext.Provider>
          </MemoryRouter>
        </FeedbackProvider>
      </QueryClientProvider>
    </ThemeProvider>,
  )
}
