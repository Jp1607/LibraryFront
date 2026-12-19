import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAppInfo } from '../../api/queries'
import { api, type ApiError } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLink from '../../components/buttons/LLink'
import LStudentPicker from '../../components/inputs/LStudentPicker'
import { LCopyStatus, LLoanStatus } from '../../components/status/LStatus'
import type { CopyLookup, Loan, Page, Student, StudentDetail } from '../../types/api'
import { formatDate, isoDate, plural } from '../../utils/format'
import RecentList from './RecentList'

interface Props {
  initialCode: string
  initialReader: number | null
  onReturn: () => void
}

/**
 * Built for the keyboard and for a barcode scanner: code + Enter, reader + Enter, Enter to confirm. The reader stays
 * selected, so the second book is only code + Enter + Enter.
 */
export default function LendPanel({ initialCode, initialReader, onReturn }: Props) {
  const info = useAppInfo()
  const [code, setCode] = useState(initialCode)
  const [found, setFound] = useState<CopyLookup | null>(null)
  const [reader, setReader] = useState<Student | null>(null)
  const [recent, setRecent] = useState<Loan[]>([])
  const [chosenDue, setChosenDue] = useState<string | null>(null) // null: the default period
  const codeInput = useRef<HTMLInputElement>(null)
  const readerInput = useRef<HTMLInputElement>(null)
  const confirmButton = useRef<HTMLButtonElement>(null)

  const lookup = useMutation<CopyLookup, ApiError, string>({
    mutationFn: number => api.get('/copies/lookup', { number }),
    onSuccess: setFound,
    onError: () => {
      setFound(null)
      codeInput.current?.select()
    },
  })
  const lend = useAction(() => api.post<Loan>('/loans', { patrimonialNumber: found!.copy.patrimonialNumber, studentId: reader!.id, ...(chosenDue ? { dueDate: chosenDue } : {}) }), {
    success: loan => `“${loan.bookTitle}” emprestado para ${loan.studentName} até ${formatDate(loan.dueDate)}.`,
    onSuccess: loan => {
      setRecent(list => [loan, ...list].slice(0, 8))
      setFound(null)
      setCode('')
      setChosenDue(null)
      codeInput.current?.focus()
    },
    onError: () => true, // shown next to the button
  })

  const detail = useQuery({ queryKey: ['students', reader?.id], queryFn: () => api.get<StudentDetail>(`/students/${reader!.id}`), enabled: !!reader })
  const open = useQuery({ queryKey: ['loans', 'open-of', reader?.id], queryFn: () => api.get<Page<Loan>>('/loans', { status: 'active', studentId: reader!.id, sort: 'dueDate' }), enabled: !!reader })
  const earliest = new Date()
  const latest = new Date()
  latest.setDate(latest.getDate() + 365)
  const defaultDue = new Date()
  defaultDue.setDate(defaultDue.getDate() + (info.data?.loanPeriodDays ?? 14))
  const dueIso = chosenDue ?? isoDate(defaultDue)
  const dueValid = dueIso >= isoDate(earliest) && dueIso <= isoDate(latest)
  const borrowing = detail.data?.borrowing
  const available = found?.copy.status === 'AVAILABLE'
  const ready = !!available && !!reader && !!borrowing?.allowed && dueValid

  // Arriving from a book or from a reader: that half is already filled in.
  const { mutate: find } = lookup
  useEffect(() => {
    if (initialCode) find(initialCode)
  }, [initialCode, find])
  useEffect(() => {
    if (initialReader) void api.get<StudentDetail>(`/students/${initialReader}`).then(data => setReader(data.student), () => undefined)
  }, [initialReader])

  useEffect(() => {
    if (ready) confirmButton.current?.focus()
    else if (available && !reader) readerInput.current?.focus()
  }, [ready, available, reader, found])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'F2') codeInput.current?.focus()
      else if (event.key === 'F4') readerInput.current?.focus()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const { reset: clearRefusal } = lend
  const submitCode = (event: FormEvent) => {
    event.preventDefault()
    clearRefusal()
    if (code.trim()) lookup.mutate(code.trim())
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, alignItems: 'start' }}>
        <Box>
          <Typography variant="h2" sx={{ mb: 1.5 }}>Livro</Typography>
          <Stack component="form" direction="row" spacing={1} onSubmit={submitCode}>
            <TextField inputRef={codeInput} autoFocus={!initialCode} label="Código do livro" value={code} onChange={event => setCode(event.target.value)} error={lookup.isError}
              helperText="Leia o código de barras ou digite e tecle Enter" slotProps={{ htmlInput: { autoComplete: 'off', inputMode: 'text' } }} />
            <Button type="submit" variant="outlined" loading={lookup.isPending} sx={{ height: 40 }}>Buscar</Button>
          </Stack>
          <Box aria-live="polite">
            {lookup.isError && (
              <Alert severity="error" sx={{ mt: 1.5 }}>
                {lookup.error.message}{' '}
                {lookup.error.code === 'COPY_NOT_FOUND' && <LLink to={`/acervo/novo?codigo=${encodeURIComponent(lookup.variables)}`}>Cadastrar este livro</LLink>}
              </Alert>
            )}
            {found && (
              <Paper variant="outlined" sx={{ p: 2, mt: 1.5 }}>
                <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h3">{found.book.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{[found.book.authors.join(', '), `Código ${found.copy.patrimonialNumber}`].filter(Boolean).join(' · ')}</Typography>
                  </Box>
                  <LCopyStatus status={found.copy.status} />
                </Stack>
                {found.copy.loan && (
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Com <LLink to={`/leitores/${found.copy.loan.studentId}`}>{found.copy.loan.studentName}</LLink> até {formatDate(found.copy.loan.dueDate)}.{' '}
                    <Button size="small" onClick={onReturn}>Registrar devolução</Button>
                  </Typography>
                )}
                {available && found.nextReservation && <Alert severity="info" sx={{ mt: 1 }}>Reservado para {found.nextReservation.studentName}.</Alert>}
              </Paper>
            )}
          </Box>
        </Box>

        <Box>
          <Typography variant="h2" sx={{ mb: 1.5 }}>Leitor</Typography>
          <LStudentPicker value={reader} inputRef={readerInput} onChange={student => {
            setReader(student)
            clearRefusal()
          }} />
          {reader && borrowing && (
            <Paper variant="outlined" sx={{ p: 2, mt: 1.5 }}>
              <Typography variant="h3"><LLink to={`/leitores/${reader.id}`}>{reader.fullName}</LLink></Typography>
              <Typography variant="body2" color="text.secondary">{reader.classGroup ? `Turma ${reader.classGroup}` : 'Sem turma'} · {borrowing.activeLoans} de {plural(borrowing.maxActive, 'livro', 'livros')}</Typography>
              {!borrowing.allowed && <Alert severity="warning" sx={{ mt: 1 }}>{borrowing.reason}</Alert>}
              {open.data?.rows.map(loan => (
                <Stack key={loan.id} direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1, fontSize: '0.875rem' }}>
                  <span>{loan.bookTitle}</span><LLoanStatus loan={loan} />
                </Stack>
              ))}
            </Paper>
          )}
        </Box>
      </Box>

      <Box sx={{ mt: 3 }} aria-live="assertive">
        {lend.isError && <Alert severity="error" sx={{ mb: 1.5 }}>{lend.error.message}</Alert>}
      </Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
        <Button ref={confirmButton} variant="contained" size="large" disabled={!ready} loading={lend.isPending} onClick={() => lend.mutate()}>Emprestar até {formatDate(dueIso)}</Button>
        <TextField type="date" label="Devolução em" size="small" value={dueIso} onChange={event => setChosenDue(event.target.value || null)}
          error={!dueValid} helperText={dueValid ? `Prazo padrão: ${info.data?.loanPeriodDays ?? 14} dias` : 'De hoje até 365 dias'}
          slotProps={{ htmlInput: { min: isoDate(earliest), max: isoDate(latest), 'aria-label': 'Data de devolução' }, inputLabel: { shrink: true } }} />
        <Typography variant="body2" color="text.secondary" sx={{ display: { xs: 'none', md: 'block' } }}>Enter confirma · F2 volta ao código · F4 vai ao leitor</Typography>
      </Stack>
      <RecentList title="Emprestados agora há pouco" loans={recent} describe={loan => `devolver até ${formatDate(loan.dueDate)}`} />
    </Box>
  )
}
