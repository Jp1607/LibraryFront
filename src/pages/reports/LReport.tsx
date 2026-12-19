import PrintIcon from '@mui/icons-material/PrintOutlined'
import DownloadIcon from '@mui/icons-material/FileDownloadOutlined'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useAppInfo } from '../../api/queries'
import LPage from '../../components/layoutComponents/LPage'
import LErrorState from '../../components/states/LErrorState'
import LRows, { type LRowsProps } from '../../components/tables/LRows'
import { LFilters } from '../../components/tables/LTable'
import { formatDateTime, isoDate } from '../../utils/format'

interface Props<T extends { id: number }> extends Pick<LRowsProps<T>, 'columns' | 'empty'> {
  title: string
  subtitle: string
  query: UseQueryResult<T[]>
  csv: string
  filters: ReactNode
  /** The filters in words, for the paper. */
  applied: (string | false)[]
  total: (rows: T[]) => string
}

/** Every report: filters on top, the same rows on screen, on A4 paper and in the CSV file. */
export default function LReport<T extends { id: number }>({ title, subtitle, query, csv, filters, applied, total, columns, empty }: Props<T>) {
  const info = useAppInfo()
  const now = new Date()
  const issued = formatDateTime(`${isoDate(now)}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`)
  const details = applied.filter(Boolean)
  return (
    <LPage title={title} back={{ to: '/relatorios', label: 'Relatórios' }}
      subtitle={<>
        <Box component="span" sx={{ displayPrint: 'none' }}>{subtitle}</Box>
        <Box component="span" sx={{ display: 'none', displayPrint: 'block', fontSize: '10pt' }}>{[info.data?.libraryName, ...details, `emitido em ${issued}`].filter(Boolean).join(' · ')}</Box>
      </>}
      actions={<>
        <Button variant="contained" startIcon={<PrintIcon />} disabled={!query.data?.length} onClick={() => window.print()}>Imprimir</Button>
        <Button variant="outlined" startIcon={<DownloadIcon />} disabled={!query.data?.length} href={csv}>Baixar CSV</Button>
      </>}>
      <Paper variant="outlined" sx={{ overflow: 'hidden', '@media print': { border: 0, overflow: 'visible' } }}>
        <LFilters>{filters}</LFilters>
        <Box sx={{ height: 3 }}>{query.isFetching && query.data && <LinearProgress sx={{ height: 3 }} aria-label="Atualizando" />}</Box>
        {query.isError
          ? <Box sx={{ p: 2 }}><LErrorState error={query.error} onRetry={() => void query.refetch()} /></Box>
          : <LRows caption={title} rows={query.data} columns={columns} empty={empty} />}
        {!!query.data?.length && <Typography sx={{ px: 2, py: 1.5, fontWeight: 600 }}>{total(query.data)}</Typography>}
      </Paper>
    </LPage>
  )
}
