import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import type { Book, BookDetail, Page } from '../../types/api'

/** Joins two registrations of the same book: the codes and the loans of the other one move to this one. */
export default function MergeDialog({ book, onClose }: { book: Book; onClose: () => void }) {
  const [text, setText] = useState(book.title)
  const [other, setOther] = useState<Book | null>(null)
  const search = other ? other.title : text
  const found = useQuery({ queryKey: ['books', 'merge', search], queryFn: () => api.get<Page<Book>>('/books', { q: search, size: 10 }), enabled: search.trim() !== '' })
  const merge = useAction(() => api.post<BookDetail>(`/books/${book.id}/merge`, { sourceId: other!.id }), { success: 'Cadastros unidos.', onSuccess: onClose })
  const label = (option: Book) => `${option.title}${option.codes.length ? ` (código ${option.codes.join(', ')})` : ''}`
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="merge-title">
      <DialogTitle id="merge-title">Unir cadastro repetido</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary" sx={{ mb: 2 }}>Escolha o outro cadastro de “{book.title}”. Os exemplares e os empréstimos dele passam para este livro, e o outro cadastro deixa de existir.</Typography>
        <Autocomplete options={(found.data?.rows ?? []).filter(option => option.id !== book.id)} value={other} onChange={(_, option) => setOther(option)} inputValue={text} onInputChange={(_, value) => setText(value)}
          filterOptions={all => all} getOptionLabel={label} getOptionKey={option => option.id} isOptionEqualToValue={(a, b) => a.id === b.id} noOptionsText="Nenhum outro livro parecido"
          renderInput={params => <TextField {...params} label="Cadastro repetido" autoFocus />} />
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>Cancelar</Button>
        <Button variant="contained" disabled={!other} loading={merge.isPending} onClick={() => merge.mutate()}>Unir</Button>
      </DialogActions>
    </Dialog>
  )
}
