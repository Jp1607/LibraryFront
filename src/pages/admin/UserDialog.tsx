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
import { useAuth } from '../../auth/auth'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import type { StaffUser } from '../../types/api'
import { orNull } from '../../utils/format'

const schema = (creating: boolean) => z.object({
  username: z.string().trim().refine(text => !creating || /^[A-Za-z0-9._-]{3,50}$/.test(text), 'Use de 3 a 50 letras sem acento, números, ponto ou hífen'),
  displayName: z.string().max(255, 'Nome longo demais'),
  role: z.enum(['ADMIN', 'LIBRARIAN']),
  password: z.string().refine(text => !creating || (text.length >= 8 && text.length <= 64), 'Use de 8 a 64 caracteres'),
})
type Form = z.infer<ReturnType<typeof schema>>

export default function UserDialog({ user, onClose }: { user?: StaffUser; onClose: () => void }) {
  const { user: me } = useAuth()
  const { control, handleSubmit, setError } = useForm<Form>({
    resolver: zodResolver(schema(!user)), defaultValues: { username: user?.username ?? '', displayName: user?.displayName ?? '', role: user?.role ?? 'LIBRARIAN', password: '' },
  })
  const save = useAction((form: Form) => {
    const body = { displayName: orNull(form.displayName), role: form.role }
    return user ? api.put<StaffUser>(`/users/${user.id}`, { ...body, active: user.active }) : api.post<StaffUser>('/users', { ...body, username: form.username, password: form.password })
  }, {
    success: saved => user ? `${saved.username} atualizado.` : `${saved.username} criado. No primeiro acesso, a pessoa escolhe a própria senha.`,
    onSuccess: onClose,
    onError: error => showServerErrors(error, setError, { username: 'username', displayName: 'displayName', password: 'password' }),
  })
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="user-title">
      <form noValidate onSubmit={handleSubmit(form => save.mutate(form))}>
        <DialogTitle id="user-title">{user ? `Editar ${user.username}` : 'Novo usuário'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {!user && <LTextField control={control} name="username" label="Login" required autoFocus autoComplete="off" slotProps={{ htmlInput: { autoCapitalize: 'none' } }} />}
            <LTextField control={control} name="displayName" label="Nome da pessoa" autoFocus={!!user} autoComplete="off" />
            <LTextField control={control} name="role" label="Perfil" select disabled={user?.id === me.id} helperText={user?.id === me.id ? 'Você não pode mudar o próprio perfil' : 'Só administradores criam usuários e veem as atividades'}>
              <MenuItem value="LIBRARIAN">Bibliotecário</MenuItem>
              <MenuItem value="ADMIN">Administrador</MenuItem>
            </LTextField>
            {!user && <LTextField control={control} name="password" label="Senha temporária" type="password" required autoComplete="new-password" helperText="A pessoa troca no primeiro acesso" />}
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
