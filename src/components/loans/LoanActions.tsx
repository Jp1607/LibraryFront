import MoreIcon from '@mui/icons-material/MoreVert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import { useState } from 'react'
import type { Loan } from '../../types/api'
import { useLoanActions } from './useLoanActions'

/** What can be done with an open loan. Returned loans have nothing to offer. */
export default function LoanActions({ loan }: { loan: Loan }) {
  const { busy, renew, giveBack } = useLoanActions()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  if (loan.returnedAt) return null
  const choose = (outcome: 'DAMAGED' | 'LOST') => {
    setAnchor(null)
    void giveBack(loan, outcome)
  }
  const about = `“${loan.bookTitle}”, com ${loan.studentName}`
  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: { md: 'flex-end' } }}>
      <Button size="small" variant="outlined" disabled={busy} aria-label={`Devolver ${about}`} onClick={() => void giveBack(loan)}>Devolver</Button>
      <Button size="small" disabled={busy} aria-label={`Renovar ${about}`} onClick={() => renew(loan)}>Renovar</Button>
      <IconButton size="small" aria-label={`Mais opções para ${about}`} aria-haspopup="menu" onClick={event => setAnchor(event.currentTarget)}><MoreIcon fontSize="small" /></IconButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => choose('DAMAGED')}>Devolver danificado</MenuItem>
        <MenuItem onClick={() => choose('LOST')}>Registrar perda</MenuItem>
      </Menu>
    </Stack>
  )
}
