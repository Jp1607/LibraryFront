import Box from '@mui/material/Box'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import LClassSelect from '../../components/inputs/LClassSelect'
import LPeriodSelect from '../../components/inputs/LPeriodSelect'
import LSelect from '../../components/inputs/LSelect'
import { useListState } from '../../components/tables/useListState'
import type { Loan, ReaderCount } from '../../types/api'
import { describePeriod, formatDate, plural } from '../../utils/format'
import { parsePreset, presetRange, PRESET_LABELS } from '../../utils/period'
import LReport from './LReport'

const SUBTITLE = 'Quem mais leu no período. Conta cada título uma vez (livro devolvido, não perdido).'

export default function BooksReadReportPage() {
  const list = useListState()
  const classGroup = list.get('turma')
  const preset = parsePreset(list.get('periodo'))
  const { from, to } = presetRange(preset, new Date(), { from: list.get('de'), to: list.get('ate') })
  const byBook = list.get('mostrar') === 'livros'
  const top = list.get('top') || '10'
  const filters = { classGroup, from, to }
  const shared = {
    title: 'Melhores leitores',
    subtitle: SUBTITLE,
    applied: [PRESET_LABELS[preset], classGroup && `Turma ${classGroup}`, `Devolvidos ${describePeriod(from, to)}`, !byBook && top !== 'todos' && `Os ${top} primeiros`],
    empty: { title: 'Nenhum livro lido neste período', hint: 'Os livros entram aqui quando são devolvidos.' },
    filters: <>
      <LSelect label="Mostrar" value={byBook ? 'livros' : 'leitores'} options={[{ value: 'leitores', label: 'Ranking de leitores' }, { value: 'livros', label: 'Livro a livro' }]} onChange={value => list.set({ mostrar: value === 'livros' ? value : '' })} />
      <LPeriodSelect preset={preset} from={from} to={to} onPreset={value => list.set({ periodo: value === 'ano' ? '' : value, de: '', ate: '' })}
        onFrom={de => list.set({ de })} onTo={ate => list.set({ ate })} />
      <LClassSelect value={classGroup} onChange={turma => list.set({ turma })} />
      {!byBook && <LSelect label="Mostrar os" value={top} options={[{ value: '10', label: '10 primeiros' }, { value: '20', label: '20 primeiros' }, { value: 'todos', label: 'Todos' }]} onChange={value => list.set({ top: value === '10' ? '' : value })} />}
    </>,
  }
  return byBook ? <ByBook shared={shared} filters={filters} /> : <ByReader shared={shared} filters={{ ...filters, top: top === 'todos' ? 0 : Number(top) }} />
}

type Filters = { classGroup: string; from: string; to: string }
type RankFilters = Filters & { top: number }
type Shared = Pick<Parameters<typeof LReport>[0], 'title' | 'subtitle' | 'applied' | 'empty' | 'filters'>

function ByReader({ shared, filters }: { shared: Shared; filters: RankFilters }) {
  const report = useQuery({
    queryKey: ['reports', 'readers', filters],
    queryFn: async () => (await api.get<ReaderCount[]>('/reports/readers', filters)).map(row => ({ ...row, id: row.studentId })),
    placeholderData: previous => previous,
  })
  return (
    <LReport {...shared} query={report} csv={api.href('/reports/readers.csv', filters)}
      total={rows => `${plural(rows.length, 'leitor', 'leitores')} no ranking`}
      columns={[
        { label: 'Posição', render: row => <Box component="span" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{row.position}º</Box> },
        { label: 'Leitor', render: row => <LLink to={`/leitores/${row.studentId}`}>{row.fullName}</LLink> },
        { label: 'Turma', render: row => row.classGroup },
        { label: 'Livros lidos', render: row => <Box component="span" sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{row.booksRead}</Box> },
        { label: 'Empréstimos devolvidos', render: row => row.loansReturned },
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
