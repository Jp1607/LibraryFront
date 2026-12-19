import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { LCopyStatus } from '../../components/status/LStatus'
import type { Copy, CopyTitle } from '../../types/api'
import { formatDate } from '../../utils/format'

/** Only copies on the shelf can be lent. */
export const isPickable = (copy: Copy) => copy.status === 'AVAILABLE'

/** The pickable copies in screen order: what the arrow keys walk through. */
export const pickableCopies = (titles: CopyTitle[]) => titles.flatMap(title => title.copies.filter(isPickable))

function whereIs(copy: Copy) {
  if (copy.status === 'ON_LOAN' && copy.loan) return `Emprestado a ${copy.loan.studentName} até ${formatDate(copy.loan.dueDate)}`
  return null
}

interface Props {
  titles: CopyTitle[]
  activeId: number | null
  onPick: (copy: Copy) => void
  onActivate: (copy: Copy) => void
}

/** The titles found for what was typed, each with every copy. The librarian picks an available one (arrows + Enter, or click). */
export default function TitleChoices({ titles, activeId, onPick, onActivate }: Props) {
  return (
    <Paper variant="outlined" sx={{ mt: 1.5, p: 1 }} role="listbox" aria-label="Livros encontrados">
      {titles.map(({ book, copies }) => (
        <Box key={book.id} sx={{ py: 1 }}>
          <Typography variant="h3">{book.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {[book.authors.join(', '), book.waiting > 0 && `${book.waiting} ${book.waiting === 1 ? 'reserva' : 'reservas'} na fila`].filter(Boolean).join(' · ')}
          </Typography>
          {copies.length === 0 && <Typography variant="body2" sx={{ mt: 0.5 }}>Nenhum exemplar no acervo.</Typography>}
          {copies.map(copy => {
            const pickable = isPickable(copy)
            const active = copy.id === activeId
            return (
              <ButtonBase key={copy.id} role="option" aria-selected={active} aria-disabled={!pickable} tabIndex={-1}
                onClick={() => pickable && onPick(copy)} onMouseEnter={() => pickable && onActivate(copy)}
                sx={{
                  display: 'flex', width: '100%', justifyContent: 'space-between', gap: 1, textAlign: 'left', px: 1, py: 0.75, mt: 0.5, borderRadius: 1,
                  border: 1, borderColor: active ? 'primary.main' : 'divider', bgcolor: active ? 'action.selected' : undefined,
                  opacity: pickable ? 1 : 0.65, cursor: pickable ? 'pointer' : 'default',
                }}>
                <Box>
                  <Typography component="span" sx={{ fontWeight: 600 }}>Código {copy.patrimonialNumber}</Typography>
                  <Typography component="span" variant="body2" color="text.secondary">
                    {' · '}{copy.shelf ? `Local ${copy.shelf}` : 'Sem localização'}
                  </Typography>
                  {whereIs(copy) && <Typography variant="body2">{whereIs(copy)}</Typography>}
                </Box>
                <LCopyStatus status={copy.status} />
              </ButtonBase>
            )
          })}
        </Box>
      ))}
    </Paper>
  )
}
