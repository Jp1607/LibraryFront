import Box from '@mui/material/Box'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import LClassSelect from '../../components/inputs/LClassSelect'
import LDateField from '../../components/inputs/LDateField'
import LSelect from '../../components/inputs/LSelect'
import { useListState } from '../../components/tables/useListState'
import type { Loan, ReaderCount } from '../../types/api'
import { describePeriod, formatDate, isoDate, plural } from '../../utils/format'
import LReport from './LReport'

const SUBTITLE = 'Conta como lido o livro devolvido no período. Livro perdido não conta.'

export default function BooksReadReportPage() {
  const list = useListState()
  const today = isoDate(new Date())
  const classGroup = list.get('turma')
  const from = list.get('de') || `${today.slice(0, 4)}-01-01`
  const to = list.get('ate') || today
  const byBook = list.get('mostrar') === 'livros'
  const filters = { classGroup, from, to }
  const shared = {
    title: 'Livros lidos',
    subtitle: SUBTITLE,
    applied: [classGroup && `Turma ${classGroup}`, `Devolvidos ${describePeriod(from, to)}`],
    empty: { title: 'Nenhum livro lido neste período', hint: 'Os livros entram aqui quando são devolvidos.' },
    filters: <>
      <LSelect label="Mostrar" value={byBook ? 'livros' : 'leitores'} options={[{ value: 'leitores', label: 'Total por leitor' }, { value: 'livros', label: 'Livro a livro' }]} onChange={value => list.set({ mostrar: value === 'livros' ? value : '' })} />
      <LClassSelect value={classGroup} onChange={turma => list.set({ turma })} />
      <LDateField label="Devolvido de" value={from} onChange={de => list.set({ de })} />
      <LDateField label="até" value={to} onChange={ate => list.set({ ate })} />
    </>,
  }
  return byBook ? <ByBook shared={shared} filters={filters} /> : <ByReader shared={shared} filters={filters} />
}

type Filters = { classGroup: string; from: string; to: string }
type Shared = Pick<Parameters<typeof LReport>[0], 'title' | 'subtitle' | 'applied' | 'empty' | 'filters'>

function ByReader({ shared, filters }: { shared: Shared; filters: Filters }) {
  const report = useQuery({
    queryKey: ['reports', 'readers', filters],
    queryFn: async () => (await api.get<ReaderCount[]>('/reports/readers', filters)).map(row => ({ ...row, id: row.studentId })),
    placeholderData: previous => previous,
  })
  const most = report.data?.[0]?.booksRead ?? 1 // the server sends the biggest first
  return (
    <LReport {...shared} query={report} csv={api.href('/reports/readers.csv', filters)}
      total={rows => `${plural(rows.reduce((sum, row) => sum + row.booksRead, 0), 'livro lido', 'livros lidos')} por ${plural(rows.length, 'leitor', 'leitores')}`}
      columns={[
        { label: 'Leitor', render: row => row.deleted ? `${row.fullName} (excluído)` : <LLink to={`/leitores/${row.studentId}`}>{row.fullName}</LLink> },
        { label: 'Turma', render: row => row.classGroup },
        {
          label: 'Livros lidos',
          render: row => (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: { md: 320 } }}>
              <Box component="span" sx={{ width: 28, textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{row.booksRead}</Box>
              <Box aria-hidden sx={{ flex: 1, maxWidth: 360 }}>
                <Box sx={{ height: 10, width: `${(row.booksRead / most) * 100}%`, bgcolor: 'primary.main', borderRadius: '0 4px 4px 0', printColorAdjust: 'exact' }} />
              </Box>
            </Box>
          ),
        },
      ]} />
  )
}

function ByBook({ shared, filters }: { shared: Shared; filters: Filters }) {
  const report = useQuery({ queryKey: ['reports', 'books-read', filters], queryFn: () => api.get<Loan[]>('/reports/books-read', filters), placeholderData: previous => previous })
  return (
    <LReport {...shared} query={report} csv={api.href('/reports/books-read.csv', filters)} total={rows => plural(rows.length, 'livro lido', 'livros lidos')}
      columns={[
        { label: 'Leitor', render: loan => <LLink to={`/leitores/${loan.studentId}`}>{loan.studentName}</LLink> },
        { label: 'Turma', render: loan => loan.classGroup },
        { label: 'Livro', render: loan => <LLink to={`/acervo/${loan.bookId}`}>{loan.bookTitle}</LLink> },
        { label: 'Código', render: loan => loan.patrimonialNumber },
        { label: 'Emprestado em', render: loan => formatDate(loan.borrowedAt) },
        { label: 'Devolvido em', render: loan => formatDate(loan.returnedAt) },
      ]} />
  )
}
