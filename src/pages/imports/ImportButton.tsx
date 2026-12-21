import UploadFileIcon from '@mui/icons-material/UploadFileOutlined'
import Button from '@mui/material/Button'
import { useState } from 'react'
import ImportWizard, { type ImportKind } from './ImportWizard'

/** "Importar planilha": opens the import wizard. */
export default function ImportButton({ kind }: { kind: ImportKind }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outlined" startIcon={<UploadFileIcon />} onClick={() => setOpen(true)}>Importar planilha</Button>
      {open && <ImportWizard kind={kind} onClose={() => setOpen(false)} />}
    </>
  )
}
