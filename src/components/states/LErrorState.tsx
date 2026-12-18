import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

export default function LErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Alert severity="error" action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Tentar de novo</Button>}>
      {error instanceof Error ? error.message : 'Algo deu errado.'}
    </Alert>
  )
}
