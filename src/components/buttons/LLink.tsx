import Link from '@mui/material/Link'
import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'

/** A text link to another screen. */
export default function LLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link component={RouterLink} to={to}>{children}</Link>
}
