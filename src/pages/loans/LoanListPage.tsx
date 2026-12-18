import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import LClassSelect from '../../components/inputs/LClassSelect'
import LSearchField from '../../components/inputs/LSearchField'
import LSelect from '../../components/inputs/LSelect'
import LPage from '../../components/layoutComponents/LPage'
import LoanActions from '../../components/loans/LoanActions'
import { LLoanStatus } from '../../components/status/LStatus'
import LTable from '../../components/tables/LTable'
import { useListState } from '../../components/tables/useListState'
import type { Loan, Page } from '../../types/api'
import { formatDate } from '../../utils/format'

const SITUATIONS = [
  { value: 'active', label: 'Em aberto' },
  { value: 'overdue', label: 'Em atraso' },
  { value: 'returned', label: 'Encerrados' },
  { value: 'all', label: 'Todos' },
]

export default function LoanListPage() {
  const list = useListState()
  const status = list.get('status') || 'active'
  const history = status === 'returned' || status === 'all'
  const sort = list.sort || (history ? 'id,desc' : 'dueDate,asc')
  const query = { status, q: list.get('q'), classGroup: list.get('turma'), ...list.paging, sort }
  const loans = useQuery({ queryKey: ['loans', query], queryFn: () => api.get<Page<Loan>>('/loans', query), placeholderData: previous => previous })
  return (
    <LPage title="Todos os empréstimos" subtitle="Procure um empréstimo para devolver, renovar ou conferir.">
      <LTable caption="Empréstimos" query={loans} list={{ ...list, sort }}
        empty={{ title: 'Nenhum empréstimo encontrado', hint: 'Mude os filtros ou registre um empréstimo.' }}
        filters={<>
          <LSearchField label="Leitor, livro ou código" value={list.get('q')} onSearch={q => list.set({ q })} />
          <LSelect label="Situação" value={status} options={SITUATIONS} onChange={value => list.set({ status: value === 'active' ? '' : value, sort: '' })} />
          <LClassSelect value={list.get('turma')} onChange={turma => list.set({ turma })} />
        </>}
        columns={[
          { label: 'Livro', sort: 'bookTitle', render: loan => <><LLink to={`/acervo/${loan.bookId}`}>{loan.bookTitle}</LLink><Typography variant="body2" color="text.secondary">Código {loan.patrimonialNumber}</Typography></> },
          { label: 'Leitor', sort: 'studentName', render: loan => <LLink to={`/leitores/${loan.studentId}`}>{loan.studentName}</LLink> },
          { label: 'Turma', sort: 'classGroup', render: loan => loan.classGroup },
          { label: 'Emprestado em', sort: 'borrowedAt', render: loan => formatDate(loan.borrowedAt) },
          { label: history ? 'Devolvido em' : 'Devolver até', sort: history ? 'returnedAt' : 'dueDate', render: loan => history ? (loan.returnedAt ? formatDate(loan.returnedAt) : null) : formatDate(loan.dueDate) },
          { label: 'Situação', render: loan => <LLoanStatus loan={loan} /> },
          { label: 'Ações', kind: 'actions', render: loan => loan.returnedAt ? null : <LoanActions loan={loan} /> },
        ]} />
    </LPage>
  )
}
