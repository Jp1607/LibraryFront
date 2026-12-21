import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/DeleteOutline'
import EditIcon from '@mui/icons-material/EditOutlined'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useGenres } from '../../api/queries'
import { api } from '../../api/requests'
import LLink from '../../components/buttons/LLink'
import ImportButton from '../imports/ImportButton'
import LLinkButton from '../../components/buttons/LLinkButton'
import LSearchField from '../../components/inputs/LSearchField'
import LSelect from '../../components/inputs/LSelect'
import LPage from '../../components/layoutComponents/LPage'
import { LAvailability, LCopyStatus } from '../../components/status/LStatus'
import LTable from '../../components/tables/LTable'
import { useListState } from '../../components/tables/useListState'
import type { Book, Copy, Page } from '../../types/api'
import { useDeleteBook } from './useDeleteBook'

/** "1001, 1002 e mais 3" */
function short(values: string[]) {
  return values.length <= 3 ? values.join(', ') || null : `${values.slice(0, 2).join(', ')} e mais ${values.length - 2}`
}

export default function BookListPage() {
  const list = useListState('title,asc')
  return list.get('conferir') ? <BooksToReview /> : <Catalogue />
}

function Catalogue() {
  const list = useListState('title,asc')
  const genres = useGenres()
  const remove = useDeleteBook()
  const available = list.get('disponivel')
  const query = { q: list.get('q'), categoryId: list.get('genero'), available: available && available === 'sim', ...list.paging }
  const books = useQuery({ queryKey: ['books', query], queryFn: () => api.get<Page<Book>>('/books', query), placeholderData: previous => previous })
  const filtered = !!(list.get('q') || list.get('genero') || available)
  return (
    <LPage title="Acervo" actions={<><ImportButton kind="books" /><LLinkButton to="/acervo/novo" variant="contained" startIcon={<AddIcon />}>Novo livro</LLinkButton></>}>
      <LTable caption="Acervo" query={books} list={list}
        empty={filtered
          ? { title: 'Nenhum livro encontrado', hint: 'Confira o que foi digitado ou mude os filtros.' }
          : { title: 'O acervo está vazio', hint: 'Cadastre o primeiro livro com nome, autor, código, gênero e localização.', action: <LLinkButton to="/acervo/novo" variant="contained">Cadastrar livro</LLinkButton> }}
        filters={<>
          <LSearchField label="Nome, autor, código ou localização" value={list.get('q')} onSearch={q => list.set({ q })} />
          <LSelect label="Gênero" any="Todos" value={genres.data ? list.get('genero') : ''} options={(genres.data ?? []).map(genre => ({ value: String(genre.id), label: genre.name }))} onChange={genero => list.set({ genero })} />
          <LSelect label="Disponibilidade" any="Todos" value={available} options={[{ value: 'sim', label: 'Disponíveis' }, { value: 'nao', label: 'Sem exemplar disponível' }]} onChange={disponivel => list.set({ disponivel })} />
        </>}
        columns={[
          { label: 'Nome', sort: 'title', render: book => <LLink to={`/acervo/${book.id}`}>{book.title}</LLink> },
          { label: 'Autor', render: book => book.authors.join(', ') || null },
          { label: 'Código', render: book => short(book.codes) },
          { label: 'Gênero', render: book => book.categories.join(', ') || null },
          { label: 'Localização', render: book => short(book.shelves) },
          { label: 'Disponibilidade', render: book => <LAvailability book={book} /> },
          { label: 'Ações', kind: 'actions', render: book => (
            <Stack direction="row" sx={{ justifyContent: { md: 'flex-end' } }}>
              <IconButton size="small" component={Link} to={`/acervo/${book.id}/editar`} aria-label={`Editar ${book.title}`}><EditIcon fontSize="small" /></IconButton>
              <IconButton size="small" aria-label={`Excluir ${book.title}`} onClick={() => void remove(book)}><DeleteIcon fontSize="small" /></IconButton>
            </Stack>
          ) },
        ]} />
    </LPage>
  )
}

/** Copies that the migration of the old database flagged. Editing one clears its note. */
function BooksToReview() {
  const list = useListState('patrimonialNumber,asc')
  const query = { needsReview: true, ...list.paging }
  const copies = useQuery({ queryKey: ['copies', query], queryFn: () => api.get<Page<Copy>>('/copies', query) })
  return (
    <LPage title="Livros a conferir" back={{ to: '/acervo', label: 'Acervo' }} subtitle="Vieram do sistema antigo com alguma dúvida. Corrija e salve o livro para tirá-lo desta lista.">
      <LTable caption="Livros a conferir" query={copies} list={list} empty={{ title: 'Nada a conferir' }}
        columns={[
          { label: 'Livro', sort: 'title', render: copy => <LLink to={`/acervo/${copy.bookId}/editar`}>{copy.bookTitle}</LLink> },
          { label: 'Código', sort: 'patrimonialNumber', render: copy => copy.patrimonialNumber },
          { label: 'Localização', sort: 'shelf', render: copy => copy.shelf },
          { label: 'Situação', render: copy => <LCopyStatus status={copy.status} /> },
          { label: 'O que conferir', render: copy => copy.reviewNote },
        ]} />
    </LPage>
  )
}
