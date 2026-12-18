import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import type { StaffUser } from '../../types/api'

export default function ResetPasswordDialog({ user, onClose }: { user: StaffUser; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const reset = useAction(() => api.post<StaffUser>(`/users/${user.id}/password`, { password }), { success: `Senha de ${user.username} redefinida.`, onSuccess: onClose })
  const submit = (event: FormEvent) => {
    event.preventDefault()
    reset.mutate()
  }
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" aria-labelledby="reset-title">
      <form onSubmit={submit}>
        <DialogTitle id="reset-title">Redefinir a senha de {user.username}</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>A pessoa é desconectada e escolhe outra senha quando entrar com esta.</DialogContentText>
          <TextField label="Senha temporária" type="password" autoFocus required autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)}
            helperText="De 8 a 64 caracteres" slotProps={{ htmlInput: { minLength: 8, maxLength: 64 } }} />
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" loading={reset.isPending}>Redefinir</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
