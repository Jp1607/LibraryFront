import Chip from '@mui/material/Chip'
import type { Book, CopyStatus, Loan } from '../../types/api'
import { plural } from '../../utils/format'
import { COPY_STATUS, type Tone } from './status'

const TONES: Record<Tone, { bgcolor: string; color: string }> = {
  good: { bgcolor: '#E3F2E9', color: '#00602B' },
  neutral: { bgcolor: '#E9EEEB', color: '#3C4841' },
  warning: { bgcolor: '#FEF3E2', color: '#7A3B05' },
  bad: { bgcolor: '#FCEDEC', color: '#8C1D18' },
}

export function LChip({ label, tone }: { label: string; tone: Tone }) {
  return <Chip size="small" label={label} sx={{ ...TONES[tone], fontWeight: 600, borderRadius: 1.5 }} />
}

export function LCopyStatus({ status }: { status: CopyStatus }) {
  return <LChip {...COPY_STATUS[status]} />
}

export function LAvailability({ book }: { book: Book }) {
  if (book.totalCopies === 0) return <LChip tone="warning" label="Sem código" />
  if (book.availableCopies === 0) return <LChip tone="neutral" label="Emprestado" />
  return <LChip tone="good" label={book.totalCopies === 1 ? 'Disponível' : `${book.availableCopies} de ${book.totalCopies} disponíveis`} />
}

export function LLoanStatus({ loan }: { loan: Loan }) {
  if (loan.status === 'overdue') return <LChip tone="bad" label={plural(loan.daysLate, 'dia de atraso', 'dias de atraso')} />
  if (loan.status === 'active') return <LChip tone="good" label="No prazo" />
  if (loan.outcome === 'LOST') return <LChip tone="bad" label="Perdido" />
  if (loan.outcome === 'DAMAGED') return <LChip tone="warning" label="Devolvido danificado" />
  return <LChip tone="neutral" label={loan.daysLate > 0 ? `Devolvido ${plural(loan.daysLate, 'dia', 'dias')} depois` : 'Devolvido'} />
}
