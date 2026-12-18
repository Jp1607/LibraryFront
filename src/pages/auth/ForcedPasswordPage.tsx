import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { useAuth } from '../../auth/auth'
import type { CurrentUser } from '../../types/api'
import PasswordForm from './PasswordForm'

export default function ForcedPasswordPage({ onChanged }: { onChanged: (user: CurrentUser) => void }) {
  const { logout } = useAuth()
  return (
    <Box component="main" sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 420, width: '100%' }}>
        <Typography variant="h1">Crie a sua senha</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2.5 }}>A senha que você recebeu é temporária. Escolha outra, que só você conheça.</Typography>
        <PasswordForm onChanged={onChanged} />
        <Button color="inherit" sx={{ mt: 1 }} onClick={logout}>Sair</Button>
      </Paper>
    </Box>
  )
}
