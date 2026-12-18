import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import { COPY_STATUS } from '../../components/status/status'
import type { Copy, CopyStatus } from '../../types/api'
import { orNull } from '../../utils/format'
import { bookSchema } from './bookSchema'

const schema = z.object({ code: bookSchema(true).shape.code, shelf: bookSchema(true).shape.shelf, status: z.string(), notes: z.string().max(500, 'Use até 500 letras') })
type Form = z.infer<typeof schema>
const CHOICES: CopyStatus[] = ['AVAILABLE', 'DAMAGED', 'LOST', 'WITHDRAWN'] // "on loan" only comes from lending

/** Adds a copy to a title or corrects one. */
export default function CopyDialog({ bookId, copy, onClose }: { bookId: number; copy?: Copy; onClose: () => void }) {
  const { control, handleSubmit, setError } = useForm<Form>({
    resolver: zodResolver(schema), defaultValues: { code: copy?.patrimonialNumber ?? '', shelf: copy?.shelf ?? '', status: copy?.status ?? 'AVAILABLE', notes: copy?.notes ?? '' },
  })
  const save = useAction((form: Form) => {
    const body = { patrimonialNumber: form.code, shelf: orNull(form.shelf), notes: orNull(form.notes), status: copy ? form.status : null }
    return copy ? api.put<Copy>(`/copies/${copy.id}`, body) : api.post<Copy>(`/books/${bookId}/copies`, body)
  }, {
    success: saved => `Exemplar ${saved.patrimonialNumber} salvo.`,
    onSuccess: onClose,
    onError: error => showServerErrors(error, setError, { patrimonialNumber: 'code', shelf: 'shelf', notes: 'notes', status: 'status' }),
  })
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="copy-title">
      <form noValidate onSubmit={handleSubmit(form => save.mutate(form))}>
        <DialogTitle id="copy-title">{copy ? `Exemplar ${copy.patrimonialNumber}` : 'Adicionar exemplar'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            <LTextField control={control} name="code" label="Código" required autoFocus autoComplete="off" />
            <LTextField control={control} name="shelf" label="Localização" autoComplete="off" />
            {copy && copy.status !== 'ON_LOAN' && (
              <LTextField control={control} name="status" label="Situação" select>
                {CHOICES.map(status => <MenuItem key={status} value={status}>{COPY_STATUS[status].label}</MenuItem>)}
              </LTextField>
            )}
            <LTextField control={control} name="notes" label="Observações" multiline minRows={2} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={save.isPending}>Salvar</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
