import Paper from '@mui/material/Paper'
import LPage from '../../components/layoutComponents/LPage'
import PasswordForm from './PasswordForm'

export default function AccountPage() {
  return (
    <LPage title="Trocar minha senha" subtitle="Os outros computadores em que você entrou serão desconectados." narrow>
      <Paper variant="outlined" sx={{ p: 3, maxWidth: 420 }}><PasswordForm onChanged={() => undefined} /></Paper>
    </LPage>
  )
}
