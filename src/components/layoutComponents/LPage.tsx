import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useEffect, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'

interface Props {
  title: string
  subtitle?: ReactNode
  back?: { to: string; label: string }
  actions?: ReactNode
  children: ReactNode
  /** Narrow pages are forms: long lines are hard to fill in. */
  narrow?: boolean
}

export default function LPage({ title, subtitle, back, actions, children, narrow }: Props) {
  useEffect(() => {
    document.title = `${title} · Biblioteca`
  }, [title])
  return (
    <Box sx={{ maxWidth: narrow ? 760 : 1240, mx: 'auto', px: { xs: 2, md: 4 }, py: { xs: 2.5, md: 4 }, '@media print': { maxWidth: 'none', p: 0 } }}>
      {back && <Link component={RouterLink} to={back.to} sx={{ display: 'inline-block', mb: 1, fontSize: '0.875rem', displayPrint: 'none' }}>← {back.label}</Link>}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-start' }, mb: 3, '@media print': { mb: 1.5 } }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h1" sx={{ overflowWrap: 'anywhere' }}>{title}</Typography>
          {subtitle && <Typography component="div" color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
        </Box>
        {actions && <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', flexShrink: 0, displayPrint: 'none' }}>{actions}</Stack>}
      </Stack>
      {children}
    </Box>
  )
}
