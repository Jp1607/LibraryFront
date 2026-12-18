import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TablePagination from '@mui/material/TablePagination'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import type { Page } from '../../types/api'
import LErrorState from '../states/LErrorState'
import LRows, { type LRowsProps } from './LRows'
import type { ListState } from './useListState'

type Props<T extends { id: number }> = Omit<LRowsProps<T>, 'rows' | 'sort' | 'onSort'> & {
  query: UseQueryResult<Page<T>>
  list: ListState
  filters?: ReactNode
}

/** A list that the server orders, filters and divides into pages. */
export default function LTable<T extends { id: number }>({ query, list, filters, ...rest }: Props<T>) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
      {filters && <LFilters>{filters}</LFilters>}
      <Box sx={{ height: 3 }}>{query.isFetching && query.data && <LinearProgress sx={{ height: 3 }} aria-label="Atualizando" />}</Box>
      {query.isError
        ? <Box sx={{ p: 2 }}><LErrorState error={query.error} onRetry={() => void query.refetch()} /></Box>
        : <LRows {...rest} rows={query.data?.rows} sort={list.sort} onSort={sort => list.set({ sort })} />}
      {query.data && query.data.totalPages > 1 && (
        <TablePagination component="div" count={query.data.totalElements} page={Math.min(list.page, query.data.totalPages - 1)} rowsPerPage={query.data.size} rowsPerPageOptions={[]}
          onPageChange={(_, page) => list.set({ page: page ? String(page) : '' })} />
      )}
    </Paper>
  )
}

export function LFilters({ children }: { children: ReactNode }) {
  return <Stack direction="row" useFlexGap spacing={1.5} sx={{ flexWrap: 'wrap', p: 2, '& > *': { flex: '1 1 160px' }, displayPrint: 'none' }}>{children}</Stack>
}
