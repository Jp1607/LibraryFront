import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams } from 'react-router'
import { api } from '../../api/requests'
import LPage from '../../components/layoutComponents/LPage'
import LErrorState from '../../components/states/LErrorState'
import type { BookDetail } from '../../types/api'
import BookForm from './BookForm'

export default function BookFormPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const book = useQuery({ queryKey: ['books', Number(id)], queryFn: () => api.get<BookDetail>(`/books/${id}`), enabled: !!id })
  return (
    <LPage title={id ? 'Editar livro' : 'Novo livro'} back={id ? { to: `/acervo/${id}`, label: 'Livro' } : { to: '/acervo', label: 'Acervo' }} narrow>
      {book.isError && <LErrorState error={book.error} />}
      {(!id || book.data) && <BookForm key={id ?? 'new'} detail={book.data} initialCode={params.get('codigo') ?? ''} />}
    </LPage>
  )
}
