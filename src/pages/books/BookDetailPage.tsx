import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import LLinkButton from '../../components/buttons/LLinkButton'
import LFacts from '../../components/layoutComponents/LFacts'
import LPage from '../../components/layoutComponents/LPage'
import LSection from '../../components/layoutComponents/LSection'
import LErrorState from '../../components/states/LErrorState'
import { LCopyStatus, LLoanStatus } from '../../components/status/LStatus'
import LRows from '../../components/tables/LRows'
import type { BookDetail, Copy, Loan, Page } from '../../types/api'
import { formatDate } from '../../utils/format'
import CopyDialog from './CopyDialog'
import MergeDialog from './MergeDialog'
import { useDeleteBook } from './useDeleteBook'

const BACK = { to: '/acervo', label: 'Acervo' }

export default function BookDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const detail = useQuery({ queryKey: ['books', id], queryFn: () => api.get<BookDetail>(`/books/${id}`) })
  const history = useQuery({ queryKey: ['loans', 'of-book', id], queryFn: () => api.get<Page<Loan>>('/loans', { status: 'returned', bookId: id, sort: 'returnedAt,desc', size: 10 }) })
  const remove = useDeleteBook(() => void navigate('/acervo', { replace: true }))
  const [editing, setEditing] = useState<Copy | 'new' | null>(null)
  const [merging, setMerging] = useState(false)

  if (detail.isError) return <LPage title="Livro" back={BACK}><LErrorState error={detail.error} /></LPage>
  if (!detail.data) return <LPage title="Livro" back={BACK}><Skeleton variant="rounded" height={160} /></LPage>
  const { book, copies } = detail.data
  const lendable = copies.find(copy => copy.status === 'AVAILABLE')
  return (
    <LPage title={book.title} subtitle={book.subtitle ?? undefined} back={BACK}
      actions={<>
        {lendable && <LLinkButton to={`/emprestar?codigo=${encodeURIComponent(lendable.patrimonialNumber)}`} variant="contained">Emprestar</LLinkButton>}
        <LLinkButton to={`/acervo/${id}/editar`} variant="outlined">Editar</LLinkButton>
        <Button color="error" onClick={() => void remove(book)}>Excluir</Button>
      </>}>
      <LSection title="Cadastro">
        <LFacts facts={[
          ['Autor', book.authors.join(', ') || '—'],
          ['Código', book.codes.join(', ') || '—'],
          ['Gênero', book.categories.join(', ') || '—'],
          ['Localização', book.shelves.join(', ') || '—'],
          ['Editora', book.publisher],
          ['Ano', book.publicationYear],
          ['ISBN', book.isbn],
        ]} />
      </LSection>
      <LSection title="Exemplares" flush actions={<Button size="small" onClick={() => setEditing('new')}>Adicionar exemplar</Button>}>
        <LRows caption="Exemplares" rows={copies} empty={{ title: 'Nenhum exemplar', hint: 'Adicione o código do livro para poder emprestar.' }}
          columns={[
            { label: 'Código', render: copy => copy.patrimonialNumber },
            { label: 'Localização', render: copy => copy.shelf },
            { label: 'Situação', render: copy => <LCopyStatus status={copy.status} /> },
            { label: 'Com quem está', render: copy => copy.loan && <><LLink to={`/leitores/${copy.loan.studentId}`}>{copy.loan.studentName}</LLink> até {formatDate(copy.loan.dueDate)} <LLoanStatus loan={copy.loan} /></> },
            { label: 'Observações', render: copy => [copy.reviewNote, copy.notes].filter(Boolean).join(' ') || null },
            { label: 'Ações', kind: 'actions', render: copy => <Button size="small" aria-label={`Editar exemplar ${copy.patrimonialNumber}`} onClick={() => setEditing(copy)}>Editar</Button> },
          ]} />
      </LSection>
      <LSection title="Últimos leitores" flush>
        <LRows caption="Últimos leitores" rows={history.data?.rows} empty={{ title: 'Ninguém devolveu este livro ainda' }}
          columns={[
            { label: 'Leitor', render: loan => <LLink to={`/leitores/${loan.studentId}`}>{loan.studentName}</LLink> },
            { label: 'Turma', render: loan => loan.classGroup },
            { label: 'Emprestado em', render: loan => formatDate(loan.borrowedAt) },
            { label: 'Devolvido em', render: loan => formatDate(loan.returnedAt) },
          ]} />
      </LSection>
      <Button size="small" color="inherit" onClick={() => setMerging(true)} sx={{ displayPrint: 'none' }}>Este livro foi cadastrado duas vezes?</Button>
      {editing && <CopyDialog bookId={id} copy={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {merging && <MergeDialog book={book} onClose={() => setMerging(false)} />}
    </LPage>
  )
}
