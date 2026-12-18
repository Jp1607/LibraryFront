import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { ReactNode } from 'react'
import LEmptyState, { type EmptyState } from '../states/LEmptyState'

export interface LColumn<T> {
  label: string
  render: (row: T) => ReactNode
  /** Name of the server field, when the list can be ordered by it. */
  sort?: string
  align?: 'right'
  /** Buttons: the header is only for screen readers and the column is not printed. */
  kind?: 'actions'
}

export interface LRowsProps<T extends { id: number }> {
  caption: string
  columns: LColumn<T>[]
  rows: T[] | undefined
  empty: EmptyState
  selection?: { ids: number[]; onChange: (ids: number[]) => void; label: (row: T) => string }
  sort?: string
  onSort?: (sort: string) => void
}

const SCREEN_READER_ONLY = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' } as const

/** A table on wide screens and on paper, a list of cards on a phone (the first column is the headline of the card). */
export default function LRows<T extends { id: number }>({ caption, columns, rows, empty, selection, sort, onSort }: LRowsProps<T>) {
  const compact = useMediaQuery(useTheme().breakpoints.down('md').replace('@media ', '@media screen and '))
  if (!rows) {
    return <Box sx={{ p: 2.5 }} role="status" aria-label="Carregando">{[0, 1, 2, 3].map(i => <Skeleton key={i} height={40} />)}</Box>
  }
  if (rows.length === 0) return <LEmptyState {...empty} />
  const [sortField, sortDirection] = (sort ?? '').split(',')
  const toggle = (id: number) => selection!.onChange(selection!.ids.includes(id) ? selection!.ids.filter(other => other !== id) : [...selection!.ids, id])

  if (compact) {
    const [first, ...others] = columns
    return (
      <Box component="ul" aria-label={caption} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {rows.map(row => (
          <Box component="li" key={row.id} sx={{ px: 2, py: 1.75, borderTop: 1, borderColor: 'divider' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
              {selection && <Checkbox sx={{ p: 0, mr: 0.5 }} checked={selection.ids.includes(row.id)} onChange={() => toggle(row.id)} slotProps={{ input: { 'aria-label': selection.label(row) } }} />}
              <Box sx={{ flex: 1, minWidth: 0 }}>{first.render(row)}</Box>
            </Stack>
            {others.map(column => {
              const content = column.render(row)
              if (content === null || content === undefined || content === '') return null
              return column.kind === 'actions'
                ? <Box key="actions" sx={{ mt: 1 }}>{content}</Box>
                : (
                  <Box key={column.label} sx={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 1, mt: 0.5, fontSize: '0.875rem' }}>
                    <Box component="span" sx={{ color: 'text.secondary' }}>{column.label}</Box>
                    <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{content}</Box>
                  </Box>
                )
            })}
          </Box>
        ))}
      </Box>
    )
  }
  const everyone = rows.map(row => row.id)
  const allSelected = !!selection && everyone.every(id => selection.ids.includes(id))
  return (
    <TableContainer sx={{ '@media print': { overflow: 'visible' } }}>
      <Table aria-label={caption}>
        <TableHead>
          <TableRow>
            {selection && (
              <TableCell padding="checkbox">
                <Checkbox checked={allSelected} indeterminate={!allSelected && selection.ids.length > 0} onChange={() => selection.onChange(allSelected ? [] : everyone)} slotProps={{ input: { 'aria-label': 'Selecionar todos desta página' } }} />
              </TableCell>
            )}
            {columns.map(column => {
              const active = !!column.sort && column.sort === sortField
              const direction = active && sortDirection === 'desc' ? 'desc' : 'asc'
              return (
                <TableCell key={column.label} align={column.align} sortDirection={active ? direction : false} sx={column.kind === 'actions' ? { displayPrint: 'none' } : undefined}>
                  {column.sort && onSort
                    ? <TableSortLabel active={active} direction={direction} onClick={() => onSort(`${column.sort},${active && direction === 'asc' ? 'desc' : 'asc'}`)}>{column.label}</TableSortLabel>
                    : column.kind === 'actions' ? <Box component="span" sx={SCREEN_READER_ONLY}>{column.label}</Box> : column.label}
                </TableCell>
              )
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map(row => (
            <TableRow key={row.id} hover selected={selection?.ids.includes(row.id)}>
              {selection && <TableCell padding="checkbox"><Checkbox checked={selection.ids.includes(row.id)} onChange={() => toggle(row.id)} slotProps={{ input: { 'aria-label': selection.label(row) } }} /></TableCell>}
              {columns.map(column => (
                <TableCell key={column.label} align={column.align} sx={{ ...(column.align === 'right' && { fontVariantNumeric: 'tabular-nums' }), ...(column.kind === 'actions' && { whiteSpace: 'nowrap', displayPrint: 'none' }) }}>
                  {column.render(row) ?? '—'}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
