import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useRef, useState, type FormEvent } from 'react'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLink from '../../components/buttons/LLink'
import type { Loan, ReturnResult } from '../../types/api'
import { plural } from '../../utils/format'
import RecentList from './RecentList'

/** One step: reading the code already registers the return. */
export default function ReturnPanel() {
  const [code, setCode] = useState('')
  const [damaged, setDamaged] = useState(false)
  const [recent, setRecent] = useState<Loan[]>([])
  const input = useRef<HTMLInputElement>(null)
  const giveBack = useAction((patrimonialNumber: string) => api.post<ReturnResult>('/loans/return', { patrimonialNumber, outcome: damaged ? 'DAMAGED' : 'RETURNED' }), {
    onSuccess: ({ loan }) => {
      setRecent(list => [loan, ...list].slice(0, 8))
      setCode('')
      setDamaged(false)
      input.current?.focus()
    },
    onError: () => {
      input.current?.select()
      return true
    },
  })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (code.trim()) giveBack.mutate(code.trim())
  }
  const result = giveBack.data
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 720 }}>
      <Stack component="form" direction="row" spacing={1} onSubmit={submit}>
        <TextField inputRef={input} autoFocus label="Código do livro" value={code} onChange={event => setCode(event.target.value)} error={giveBack.isError}
          helperText="Leia o código de barras ou digite e tecle Enter" slotProps={{ htmlInput: { autoComplete: 'off' } }} />
        <Button type="submit" variant="contained" loading={giveBack.isPending} sx={{ height: 40 }}>Devolver</Button>
      </Stack>
      <FormControlLabel control={<Checkbox checked={damaged} onChange={event => setDamaged(event.target.checked)} />} label="Voltou danificado" />
      <Typography variant="body2" color="text.secondary">Não tem o código? <LLink to="/emprestimos">Procure pelo nome do leitor ou do livro</LLink>.</Typography>
      <Box aria-live="assertive" sx={{ mt: 2 }}>
        {giveBack.isError && <Alert severity="error">{giveBack.error.message}</Alert>}
        {result && (
          <Stack spacing={1.5}>
            <Alert severity="success">
              <AlertTitle>{result.loan.bookTitle}</AlertTitle>
              Devolvido por {result.loan.studentName}{result.loan.classGroup && ` (${result.loan.classGroup})`}
              {result.loan.daysLate > 0 ? `, com ${plural(result.loan.daysLate, 'dia', 'dias')} de atraso.` : ', no prazo.'}
            </Alert>
            {result.nextReservation && (
              <Alert severity="warning" variant="filled">
                Separe este livro: {result.nextReservation.studentName}{result.nextReservation.classGroup && ` (${result.nextReservation.classGroup})`} está na fila de espera.
              </Alert>
            )}
          </Stack>
        )}
      </Box>
      <RecentList title="Devolvidos agora há pouco" loans={recent} describe={loan => loan.daysLate > 0 ? `${plural(loan.daysLate, 'dia', 'dias')} de atraso` : 'no prazo'} />
    </Box>
  )
}
