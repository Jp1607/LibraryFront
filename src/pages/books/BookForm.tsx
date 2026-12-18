import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import InputAdornment from '@mui/material/InputAdornment'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { api, type ApiError } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLinkButton from '../../components/buttons/LLinkButton'
import LMore from '../../components/inputs/LMore'
import LTagsField from '../../components/inputs/LTagsField'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import type { Book, BookDetail } from '../../types/api'
import { orNull } from '../../utils/format'
import { bookSchema, splitCodes, toBookForm, type BookFormValues } from './bookSchema'

const SERVER_FIELDS = {
  title: 'title', authors: 'authors', categories: 'genres', isbn: 'isbn', publisher: 'publisher', publicationYear: 'year', subtitle: 'subtitle',
  patrimonialNumber: 'code', 'copies[0].patrimonialNumber': 'code', 'copies[0].shelf': 'shelf', 'copy.patrimonialNumber': 'code', 'copy.shelf': 'shelf', copies: 'otherCodes',
} as const

interface Save {
  form: BookFormValues
  another: boolean
  /** An existing title that receives the code as one more copy. */
  into?: Book
}

/** One form, whatever is behind it: the title and its (first) copy are saved together. */
export default function BookForm({ detail, initialCode }: { detail?: BookDetail; initialCode: string }) {
  const navigate = useNavigate()
  const id = detail?.book.id
  const owned = detail?.copies.filter(copy => copy.status !== 'WITHDRAWN') ?? []
  const single = owned.length === 1 ? owned[0] : undefined
  const withCode = !id || !!single
  const { control, handleSubmit, setError, setValue, setFocus, reset } = useForm<BookFormValues>({
    resolver: zodResolver(bookSchema(withCode)), defaultValues: toBookForm(detail, single?.patrimonialNumber ?? initialCode),
  })
  const next = useQuery({ queryKey: ['next-number'], queryFn: () => api.get<{ patrimonialNumber: string }>('/copies/next-number'), enabled: !id })
  const code = useWatch({ control, name: 'code' })
  const [twins, setTwins] = useState<{ save: Save; books: Book[] } | null>(null)

  const refused = (error: ApiError) => showServerErrors(error, setError, SERVER_FIELDS)
  const save = useAction(async ({ form, into }: Save) => {
    const copies = [form.code, ...splitCodes(form.otherCodes)].map(number => ({ patrimonialNumber: number, shelf: orNull(form.shelf) }))
    if (into) {
      for (const copy of copies) await api.post(`/books/${into.id}/copies`, copy)
      return api.get<BookDetail>(`/books/${into.id}`)
    }
    const title = {
      title: form.title, subtitle: orNull(form.subtitle), authors: form.authors, categories: form.genres,
      isbn: orNull(form.isbn), publisher: orNull(form.publisher), publicationYear: form.year ? Number(form.year) : null,
    }
    return id
      ? api.put<BookDetail>(`/books/${id}`, { ...title, copy: single ? { id: single.id, patrimonialNumber: form.code, shelf: orNull(form.shelf) } : null })
      : api.post<BookDetail>('/books', { ...title, copies })
  }, {
    success: (saved, { into }) => into ? `Mais um exemplar de “${saved.book.title}” no acervo.` : `“${saved.book.title}” ${id ? 'atualizado' : 'cadastrado'}.`,
    onSuccess: (saved, { form, another }) => {
      setTwins(null)
      if (another) {
        reset({ ...toBookForm(undefined, ''), shelf: form.shelf, genres: form.genres }) // the next one usually sits on the same shelf
        setFocus('title')
      } else {
        void navigate(`/acervo/${saved.book.id}`, { replace: true })
      }
    },
    onError: error => {
      setTwins(null)
      return refused(error)
    },
  })

  /** Before registering a book, checks whether it is another copy of one that is already there. */
  const check = useAction(async (request: Save) => ({ request, books: await api.get<Book[]>('/books/same-title', { title: request.form.title }) }), {
    onSuccess: ({ request, books }) => books.length > 0 ? setTwins({ save: request, books }) : save.mutate(request),
  })
  const submit = (another: boolean) => handleSubmit(form => id ? save.mutate({ form, another }) : check.mutate({ form, another }))
  const busy = save.isPending || check.isPending
  const suggestion = next.data?.patrimonialNumber

  return (
    <Paper variant="outlined" component="form" noValidate onSubmit={submit(false)} sx={{ p: 3 }}>
      <Stack spacing={2.5}>
        <LTextField control={control} name="title" label="Nome" required autoFocus autoComplete="off" />
        <LTagsField control={control} name="authors" label="Autor" source="/authors" helperText="Mais de um? Tecle Enter depois de cada nome" />
        {withCode && (
          <LTextField control={control} name="code" label="Código" required autoComplete="off" helperText="O número da etiqueta do livro"
            onKeyDown={event => { // a scanner ends with Enter: that must not save a half-filled form
              if (event.key === 'Enter') event.preventDefault()
            }}
            slotProps={{ input: { endAdornment: !code && suggestion && <InputAdornment position="end"><Button size="small" onClick={() => setValue('code', suggestion, { shouldValidate: true })}>Usar {suggestion}</Button></InputAdornment> } }} />
        )}
        <LTagsField control={control} name="genres" label="Gênero" source="/categories" />
        {withCode && <LTextField control={control} name="shelf" label="Localização" autoComplete="off" placeholder="Estante A, prateleira 3" />}
        {!withCode && <Alert severity="info">Este livro tem {owned.length} exemplares. O código e a localização de cada um ficam na página do livro.</Alert>}
        <LMore filled={!!(detail?.book.isbn || detail?.book.publisher || detail?.book.publicationYear || detail?.book.subtitle)}>
          {!id && <LTextField control={control} name="otherCodes" label="Códigos de outros exemplares iguais" autoComplete="off" helperText="Separe por vírgula. Ficam na mesma localização." />}
          <LTextField control={control} name="subtitle" label="Subtítulo" autoComplete="off" />
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { sm: '1fr 1fr 110px' } }}>
            <LTextField control={control} name="isbn" label="ISBN" autoComplete="off" />
            <LTextField control={control} name="publisher" label="Editora" autoComplete="off" />
            <LTextField control={control} name="year" label="Ano" autoComplete="off" slotProps={{ htmlInput: { inputMode: 'numeric' } }} />
          </Box>
        </LMore>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button type="submit" variant="contained" loading={busy}>Salvar</Button>
          {!id && <Button variant="outlined" disabled={busy} onClick={submit(true)}>Salvar e cadastrar outro</Button>}
          <LLinkButton to={id ? `/acervo/${id}` : '/acervo'} color="inherit">Cancelar</LLinkButton>
        </Stack>
      </Stack>
      <Dialog open={!!twins} onClose={() => setTwins(null)} fullWidth maxWidth="sm" aria-labelledby="twins-title">
        <DialogTitle id="twins-title">Este livro já está no acervo</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary" sx={{ mb: 2 }}>É mais um exemplar do mesmo livro ou é outro livro com o mesmo nome?</Typography>
          <Stack spacing={1.5}>
            {twins?.books.map(book => (
              <Paper key={book.id} variant="outlined" sx={{ p: 2 }}>
                <Typography variant="h3">{book.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{[book.authors.join(', ') || 'Sem autor', book.codes.length > 0 && `Código ${book.codes.join(', ')}`].filter(Boolean).join(' · ')}</Typography>
                <Button variant="contained" size="small" loading={save.isPending} onClick={() => save.mutate({ ...twins.save, into: book })}>É mais um exemplar deste</Button>
              </Paper>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => setTwins(null)}>Voltar</Button>
          <Button disabled={save.isPending} onClick={() => twins && save.mutate(twins.save)}>É outro livro, cadastrar</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}
