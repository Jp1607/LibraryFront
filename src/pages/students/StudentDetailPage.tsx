import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLink from '../../components/buttons/LLink'
import LLinkButton from '../../components/buttons/LLinkButton'
import LPhone from '../../components/buttons/LPhone'
import LFacts from '../../components/layoutComponents/LFacts'
import LPage from '../../components/layoutComponents/LPage'
import LSection from '../../components/layoutComponents/LSection'
import LoanActions from '../../components/loans/LoanActions'
import LErrorState from '../../components/states/LErrorState'
import { LChip, LLoanStatus } from '../../components/status/LStatus'
import LRows from '../../components/tables/LRows'
import type { Loan, Page, StudentDetail } from '../../types/api'
import { formatDate } from '../../utils/format'
import { useDeleteReader } from './useDeleteReader'

const BACK = { to: '/leitores', label: 'Leitores' }

export default function StudentDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const detail = useQuery({ queryKey: ['students', id], queryFn: () => api.get<StudentDetail>(`/students/${id}`) })
  const open = useQuery({ queryKey: ['loans', 'open-of', id], queryFn: () => api.get<Page<Loan>>('/loans', { status: 'active', studentId: id, sort: 'dueDate' }) })
  const read = useQuery({ queryKey: ['loans', 'read-by', id], queryFn: () => api.get<Loan[]>('/reports/books-read', { studentId: id }) })
  const remove = useDeleteReader(() => void navigate('/leitores', { replace: true }))
  const changeState = useAction((active: boolean) => api.patch<StudentDetail>(`/students/${id}/state`, { active }),
    { success: ({ student }) => student.active ? `${student.fullName} pode pegar livros de novo.` : `Cadastro de ${student.fullName} desativado.` })

  if (detail.isError) return <LPage title="Leitor" back={BACK}><LErrorState error={detail.error} /></LPage>
  if (!detail.data) return <LPage title="Leitor" back={BACK}><Skeleton variant="rounded" height={160} /></LPage>
  const { student, guardians, address, borrowing } = detail.data
  return (
    <LPage title={student.fullName} back={BACK}
      subtitle={<Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}><span>{student.classGroup ? `Turma ${student.classGroup}` : 'Sem turma'}</span>{!student.active && <LChip tone="neutral" label="Inativo" />}</Stack>}
      actions={<>
        <LLinkButton to={`/emprestar?leitor=${id}`} variant="contained" disabled={!student.active}>Emprestar</LLinkButton>
        <LLinkButton to={`/leitores/${id}/editar`} variant="outlined">Editar</LLinkButton>
        <Button color="inherit" loading={changeState.isPending} onClick={() => changeState.mutate(!student.active)}>{student.active ? 'Desativar' : 'Reativar'}</Button>
        <Button color="error" onClick={() => void remove(student)}>Excluir</Button>
      </>}>
      {detail.data.reviewNote && (
        <Alert severity="info" sx={{ mb: 3, displayPrint: 'none' }}
          action={<LLinkButton to={`/leitores/${id}/editar`} color="inherit" size="small">Corrigir</LLinkButton>}>
          {detail.data.reviewNote}
        </Alert>
      )}
      {borrowing.reason && student.active && <Alert severity="warning" sx={{ mb: 3, displayPrint: 'none' }}>{borrowing.reason}</Alert>}
      <LSection title="Cadastro">
        <LFacts facts={[
          ['Endereço', address ?? '—'],
          ['Telefone', student.contact ? <LPhone contact={student.contact} /> : '—'],
          ['Matrícula', student.registrationNumber],
          ...guardians.map((guardian): [string, React.ReactNode] => [
            guardian.relationship ? `Responsável (${guardian.relationship})` : 'Responsável',
            <>{guardian.fullName}{guardian.contact && <><br /><LPhone contact={guardian.contact} /></>}{guardian.email && <><br />{guardian.email}</>}</>,
          ]),
        ]} />
      </LSection>
      <LSection title="Com o leitor agora" flush>
        <LRows caption="Livros com o leitor" rows={open.data?.rows} empty={{ title: 'Nenhum livro emprestado' }}
          columns={[
            { label: 'Livro', render: loan => <LLink to={`/acervo/${loan.bookId}`}>{loan.bookTitle}</LLink> },
            { label: 'Código', render: loan => loan.patrimonialNumber },
            { label: 'Emprestado em', render: loan => formatDate(loan.borrowedAt) },
            { label: 'Devolver até', render: loan => formatDate(loan.dueDate) },
            { label: 'Situação', render: loan => <LLoanStatus loan={loan} /> },
            { label: 'Ações', kind: 'actions', render: loan => <LoanActions loan={loan} /> },
          ]} />
      </LSection>
      <LSection title={read.data?.length ? `Livros lidos (${read.data.length})` : 'Livros lidos'} flush
        actions={!!read.data?.length && (
          <Stack direction="row" spacing={1} sx={{ displayPrint: 'none' }}>
            <Button size="small" onClick={() => window.print()}>Imprimir</Button>
            <Button size="small" href={api.href('/reports/books-read.csv', { studentId: id })}>Baixar CSV</Button>
          </Stack>
        )}>
        <LRows caption="Livros lidos" rows={read.data} empty={{ title: 'Nenhum livro lido ainda', hint: 'Cada livro devolvido entra aqui, com as datas.' }}
          columns={[
            { label: 'Livro', render: loan => <LLink to={`/acervo/${loan.bookId}`}>{loan.bookTitle}</LLink> },
            { label: 'Código', render: loan => loan.patrimonialNumber },
            { label: 'Emprestado em', render: loan => formatDate(loan.borrowedAt) },
            { label: 'Devolvido em', render: loan => formatDate(loan.returnedAt) },
          ]} />
      </LSection>
    </LPage>
  )
}
