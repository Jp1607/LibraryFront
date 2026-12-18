import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import Alert from '@mui/material/Alert'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { useAppInfo } from '../../api/queries'
import { api, type ApiError } from '../../api/requests'
import type { CurrentUser } from '../../types/api'

export default function LoginPage({ onLogin }: { onLogin: (user: CurrentUser) => void }) {
  const info = useAppInfo()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const login = useMutation<CurrentUser, ApiError>({ mutationFn: () => api.post('/auth/login', { username, password }), onSuccess: onLogin })
  useEffect(() => {
    document.title = 'Entrar · Biblioteca'
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    login.mutate()
  }
  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, borderTop: 6, borderColor: 'primary.main' }}>
      <Box sx={{ width: '100%', maxWidth: 380 }}>
        <Stack spacing={1.5} sx={{ alignItems: 'center', mb: 3, textAlign: 'center' }}>
          <Avatar variant="rounded" sx={{ bgcolor: 'primary.main', width: 52, height: 52 }}><AutoStoriesIcon /></Avatar>
          <Typography variant="h1">{info.data?.libraryName ?? 'Biblioteca'}</Typography>
        </Stack>
        <Paper variant="outlined" component="form" onSubmit={submit} sx={{ p: 3 }}>
          <Stack spacing={2}>
            {login.isError && <Alert severity="error">{login.error.message}</Alert>}
            <TextField label="Login" name="username" autoComplete="username" autoFocus required value={username} onChange={event => setUsername(event.target.value)} slotProps={{ htmlInput: { autoCapitalize: 'none' } }} />
            <TextField label="Senha" name="password" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} />
            <Button type="submit" variant="contained" size="large" loading={login.isPending}>Entrar</Button>
          </Stack>
        </Paper>
        {info.data?.demo
          ? <Alert severity="info" sx={{ mt: 2 }}>Demonstração: entre com <strong>admin</strong> ou <strong>biblioteca</strong>, senha <strong>demo1234</strong>.</Alert>
          : <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>Esqueceu a senha? Peça a um administrador para redefinir.</Typography>}
      </Box>
    </Box>
  )
}
