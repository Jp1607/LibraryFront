import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import LPhone from '../../components/buttons/LPhone'
import LClassSelect from '../../components/inputs/LClassSelect'
import LDateField from '../../components/inputs/LDateField'
import type { LColumn } from '../../components/tables/LRows'
import { useListState } from '../../components/tables/useListState'
import type { LoanContact } from '../../types/api'
import { describePeriod, formatDate, plural } from '../../utils/format'
import LReport from './LReport'

type Row = LoanContact & { id: number }

const KINDS = {
  'on-loan': {
    title: 'Livros emprestados',
    subtitle: 'Tudo o que está fora da biblioteca agora. O período é o da data do empréstimo.',
    empty: { title: 'Nenhum livro emprestado', hint: 'Com estes filtros, todos os livros estão na biblioteca.' },
    total: (rows: Row[]) => plural(rows.length, 'livro emprestado', 'livros emprestados'),
  },
  overdue: {
    title: 'Atrasos na devolução',
    subtitle: 'Do maior atraso para o menor. O período é o da data do empréstimo.',
    empty: { title: 'Nenhum atraso', hint: 'Com estes filtros, todos estão dentro do prazo.' },
    total: (rows: Row[]) => `${plural(rows.length, 'livro em atraso', 'livros em atraso')}, com ${plural(new Set(rows.map(row => row.loan.studentId)).size, 'leitor', 'leitores')}`,
  },
}

/** "Livros emprestados" and "Atrasos na devolução": the same list, the second one with the days late. */
export default function LoansReportPage({ kind }: { kind: keyof typeof KINDS }) {
  const list = useListState()
  const [classGroup, from, to] = [list.get('turma'), list.get('de'), list.get('ate')]
  const filters = { classGroup, from, to }
  const report = useQuery({
    queryKey: ['reports', kind, filters],
    queryFn: async () => (await api.get<LoanContact[]>(`/reports/${kind}`, filters)).map((row): Row => ({ ...row, id: row.loan.id })),
    placeholderData: previous => previous,
  })
  const { title, subtitle, empty, total } = KINDS[kind]
  const columns: LColumn<Row>[] = [
    { label: 'Livro', render: row => <LLink to={`/acervo/${row.loan.bookId}`}>{row.loan.bookTitle}</LLink> },
    { label: 'Código', render: row => row.loan.patrimonialNumber },
    { label: 'Leitor', render: row => <LLink to={`/leitores/${row.loan.studentId}`}>{row.loan.studentName}</LLink> },
    { label: 'Turma', render: row => row.loan.classGroup },
    { label: 'Telefone', render: row => row.studentContact || row.guardianContact ? <LPhone contact={row.studentContact ?? row.guardianContact} /> : null },
    { label: 'Emprestado em', render: row => formatDate(row.loan.borrowedAt) },
    { label: 'Devolver até', render: row => formatDate(row.loan.dueDate) },
  ]
  if (kind === 'overdue') columns.push({ label: 'Dias de atraso', align: 'right', render: row => <strong>{row.loan.daysLate}</strong> })
  return (
    <LReport title={title} subtitle={subtitle} query={report} columns={columns} empty={empty} total={total}
      csv={api.href(`/reports/${kind}.csv`, filters)} applied={[classGroup && `Turma ${classGroup}`, describePeriod(from, to) && `Emprestados ${describePeriod(from, to)}`]}
      filters={<>
        <LClassSelect value={classGroup} onChange={turma => list.set({ turma })} />
        <LDateField label="Emprestado de" value={from} onChange={de => list.set({ de })} />
        <LDateField label="até" value={to} onChange={ate => list.set({ ate })} />
      </>} />
  )
}
