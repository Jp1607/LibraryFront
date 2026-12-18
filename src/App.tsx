import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { BrowserRouter } from 'react-router'
import { createQueryClient } from './api/queryClient'
import FeedbackProvider from './components/feedback/FeedbackProvider'
import AuthGate from './auth/AuthGate'
import AppRoutes from './routes/Routes'
import { theme } from './styles/theme'

export default function App() {
  const [queryClient] = useState(createQueryClient)
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <FeedbackProvider>
          <BrowserRouter>
            <AuthGate>
              <AppRoutes />
            </AuthGate>
          </BrowserRouter>
        </FeedbackProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
