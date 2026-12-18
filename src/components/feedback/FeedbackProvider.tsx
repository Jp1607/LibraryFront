import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Snackbar from '@mui/material/Snackbar'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { FeedbackContext, type ConfirmOptions, type Severity } from './feedback'

interface Question extends ConfirmOptions {
  answer: (confirmed: boolean) => void
}

/** Snackbars and confirmation dialogs for the whole app. */
export default function FeedbackProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<{ text: string; severity: Severity; key: number } | null>(null)
  const [open, setOpen] = useState(false)
  const [question, setQuestion] = useState<Question | null>(null)
  const [asking, setAsking] = useState(false)

  const notify = useCallback((text: string, severity: Severity = 'success') => {
    setMessage({ text, severity, key: Date.now() })
    setOpen(true)
  }, [])
  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>(answer => {
    setQuestion({ ...options, answer })
    setAsking(true)
  }), [])
  const value = useMemo(() => ({ notify, confirm }), [notify, confirm])

  const answer = (confirmed: boolean) => {
    setAsking(false)
    question?.answer(confirmed)
  }

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Snackbar key={message?.key} open={open} autoHideDuration={message?.severity === 'error' ? 9000 : 5000} sx={{ displayPrint: 'none' }}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={message?.severity} variant="filled" onClose={() => setOpen(false)} sx={{ maxWidth: 560 }}>{message?.text}</Alert>
      </Snackbar>
      <Dialog open={asking} onClose={() => answer(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{question?.title}</DialogTitle>
        <DialogContent><DialogContentText>{question?.message}</DialogContentText></DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={() => answer(false)}>Cancelar</Button>
          <Button variant="contained" color={question?.danger ? 'error' : 'primary'} autoFocus onClick={() => answer(true)}>{question?.confirmLabel}</Button>
        </DialogActions>
      </Dialog>
    </FeedbackContext.Provider>
  )
}
