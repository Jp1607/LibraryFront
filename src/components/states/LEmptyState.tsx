import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

export interface EmptyState {
  title: string
  hint?: string
  action?: ReactNode
}

export default function LEmptyState({ title, hint, action }: EmptyState) {
  return (
    <Box sx={{ py: 6, px: 2, textAlign: 'center' }}>
      <Typography variant="h3" component="p">{title}</Typography>
      {hint && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{hint}</Typography>}
      {action && <Box sx={{ mt: 2 }}>{action}</Box>}
    </Box>
  )
}
