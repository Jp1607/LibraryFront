import CloudUploadIcon from '@mui/icons-material/CloudUploadOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import Link from '@mui/material/Link'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import Switch from '@mui/material/Switch'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type DragEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { api, type ApiError } from '../../api/requests'
import { useAuth } from '../../auth/auth'
import type { ImportColumns, ImportResult } from '../../types/api'
import { plural } from '../../utils/format'
import { choose, fromSuggestions, isTaken, missingRequired, toMapping, type Links } from './linking'

export type ImportKind = 'books' | 'students'

const STEPS = ['Arquivo', 'Ligar colunas', 'Conferir', 'Pronto']
const MAX_ERROR_LINES = 100

const TEXT = {
  books: { title: 'Importar livros de uma planilha', template: 'modelo-acervo.csv', list: { to: '/acervo', label: 'Ver o acervo' } },
  students: { title: 'Importar leitores de uma planilha', template: 'modelo-leitores.csv', list: { to: '/leitores', label: 'Ver os leitores' } },
}

function summary(kind: ImportKind, result: ImportResult) {
  if (kind === 'books') {
    return [
      plural(result.toCreate, 'livro novo', 'livros novos'),
      plural(result.toUpdate, 'exemplar novo de livro já cadastrado', 'exemplares novos de livros já cadastrados'),
      plural(result.toSkip, 'linha já cadastrada (ignorada)', 'linhas já cadastradas (ignoradas)'),
      plural(result.withErrors, 'linha com erro', 'linhas com erro'),
    ]
  }
  return [
    plural(result.toCreate, 'leitor novo', 'leitores novos'),
    plural(result.toUpdate, 'leitor a atualizar', 'leitores a atualizar'),
    plural(result.toSkip, 'linha ignorada', 'linhas ignoradas'),
    plural(result.withErrors, 'linha com erro', 'linhas com erro'),
  ]
}

interface Settings {
  sheet: string | null
  headerRow: boolean
}

function form(file: File, settings: Settings, extra: Record<string, string> = {}) {
  const data = new FormData()
  data.append('file', file)
  if (settings.sheet) data.append('sheet', settings.sheet)
  data.append('headerRow', String(settings.headerRow))
  for (const [key, value] of Object.entries(extra)) data.append(key, value)
  return data
}

/** Imports a CSV or XLSX in four steps: choose the file, link its columns to the app's fields, check, done. */
export default function ImportWizard({ kind, onClose }: { kind: ImportKind; onClose: () => void }) {
  const text = TEXT[kind]
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const picker = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(0)
  const [file, setFile] = useState<File | null>(null)
  const [settings, setSettings] = useState<Settings>({ sheet: null, headerRow: true })
  const [info, setInfo] = useState<ImportColumns | null>(null)
  const [links, setLinks] = useState<Links>({})
  const [preview, setPreview] = useState<ImportResult | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const fail = (error: ApiError) => setProblem(error.message)
  const readColumns = useMutation({
    mutationFn: ({ chosen, options }: { chosen: File; options: Settings }) => api.post<ImportColumns>(`/imports/${kind}/columns`, form(chosen, options)),
    onSuccess: (data, { chosen, options }) => {
      setProblem(null)
      setFile(chosen)
      setSettings({ sheet: data.sheet, headerRow: options.headerRow })
      setInfo(data)
      setLinks(fromSuggestions(data.suggestions))
      setStep(1)
    },
    onError: fail,
  })
  const check = useMutation({
    mutationFn: () => api.post<ImportResult>(`/imports/${kind}/preview`, form(file!, settings, { mapping: JSON.stringify(toMapping(links)) })),
    onSuccess: data => {
      setProblem(null)
      setPreview(data)
      setStep(2)
    },
    onError: fail,
  })
  const run = useMutation({
    mutationFn: (skipErrors: boolean) => api.post<ImportResult>(`/imports/${kind}`, form(file!, settings, { mapping: JSON.stringify(toMapping(links)), skipErrors: String(skipErrors) })),
    onSuccess: data => {
      setProblem(null)
      setResult(data)
      setStep(3)
      void queryClient.invalidateQueries()
    },
    onError: fail,
  })

  const choosing = (chosen: File | undefined, options: Settings = { sheet: null, headerRow: true }) => {
    if (chosen) readColumns.mutate({ chosen, options })
  }
  const drop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    choosing(event.dataTransfer.files[0])
  }
  const missing = info ? missingRequired(links, info.fields) : []
  const busy = readColumns.isPending || check.isPending || run.isPending

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="md" aria-labelledby="import-title">
      <DialogTitle id="import-title">{text.title}</DialogTitle>
      <DialogContent>
        <Stepper activeStep={step} alternativeLabel sx={{ mb: 3 }}>
          {STEPS.map(label => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
        </Stepper>
        {problem && <Alert severity="error" sx={{ mb: 2 }} role="alert">{problem}</Alert>}

        {step === 0 && (
          <Box>
            <Box
              onDragOver={event => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={drop}
              sx={{ border: '2px dashed', borderColor: dragging ? 'primary.main' : 'divider', borderRadius: 2, p: 4, textAlign: 'center' }}
            >
              <CloudUploadIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography sx={{ my: 1 }}>Arraste a planilha para cá ou escolha o arquivo no computador.</Typography>
              <Button variant="contained" loading={readColumns.isPending} onClick={() => picker.current?.click()}>Escolher arquivo</Button>
              <input ref={picker} type="file" hidden data-testid="import-file" accept=".csv,.txt,.xlsx" aria-label="Arquivo da planilha"
                onChange={event => { choosing(event.target.files?.[0]); event.target.value = '' }} />
            </Box>
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              Aceitamos arquivos .xlsx (Excel) e .csv. Se a sua planilha for .xls ou .ods, abra no Excel ou no LibreOffice e salve como .xlsx.
              Cada arquivo pode ter até 5.000 linhas.
            </Typography>
            <Link href={api.href(`/imports/${kind}/template.csv`)} sx={{ display: 'inline-block', mt: 1 }}>Baixar modelo</Link>
          </Box>
        )}

        {step === 1 && info && file && (
          <Box>
            <Typography sx={{ mb: 2 }}>
              Arquivo <strong>{file.name}</strong>, com {plural(info.lineCount, 'linha', 'linhas')}. Para cada coluna do arquivo, escolha o campo do programa que ela preenche.
              As colunas que ficarem em “Não importar” são deixadas de fora.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 2 }}>
              <FormControlLabel label="A primeira linha tem os nomes das colunas" control={
                <Switch checked={settings.headerRow} onChange={event => choosing(file, { sheet: settings.sheet, headerRow: event.target.checked })} />} />
              {info.sheets.length > 1 && (
                <TextField select size="small" label="Aba da planilha" value={settings.sheet ?? ''} sx={{ minWidth: 200 }} slotProps={{ select: { native: true } }}
                  onChange={event => choosing(file, { sheet: event.target.value, headerRow: settings.headerRow })}>
                  {info.sheets.map(name => <option key={name} value={name}>{name}</option>)}
                </TextField>
              )}
            </Box>
            <Table size="small" aria-label="Colunas do arquivo">
              <TableHead>
                <TableRow><TableCell>Coluna do arquivo</TableCell><TableCell>Exemplos</TableCell><TableCell sx={{ width: 260 }}>Campo do programa</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {info.columns.map(column => (
                  <TableRow key={column.index}>
                    <TableCell sx={{ fontWeight: 600 }}>{column.header}</TableCell>
                    <TableCell sx={{ color: 'text.secondary', maxWidth: 280, overflowWrap: 'anywhere' }}>{column.samples.slice(0, 3).join(' · ') || '—'}</TableCell>
                    <TableCell>
                      <TextField select size="small" fullWidth value={links[column.index] ?? ''} slotProps={{ select: { native: true }, htmlInput: { 'aria-label': `Campo para a coluna ${column.header}` } }}
                        onChange={event => setLinks(choose(links, info.fields, column.index, event.target.value))}>
                        <option value="">Não importar</option>
                        {info.fields.map(field => (
                          <option key={field.id} value={field.id} disabled={isTaken(links, info.fields, column.index, field.id)}>
                            {field.label}{field.required ? ' *' : ''}{isTaken(links, info.fields, column.index, field.id) ? ' (já ligado)' : ''}
                          </option>
                        ))}
                      </TextField>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {missing.length > 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Falta ligar {missing.length === 1 ? 'o campo' : 'os campos'} {missing.map(field => field.label).join(', ')}. Escolha, na lista de alguma coluna, o campo marcado com *.
              </Alert>
            )}
            {info.fields.some(field => field.multi) && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {info.fields.filter(field => field.multi).map(field => field.label).join(' e ')} aceitam mais de uma coluna do arquivo.
              </Typography>
            )}
          </Box>
        )}

        {step === 2 && preview && (
          <Box>
            <Typography component="ul" sx={{ mt: 0 }}>{summary(kind, preview).map(line => <li key={line}>{line}</li>)}</Typography>
            {preview.ignoredColumns.length > 0 && <Typography color="text.secondary" sx={{ mb: 1 }}>Colunas deixadas de fora: {preview.ignoredColumns.join(', ')}.</Typography>}
            {preview.withErrors > 0 ? (
              <>
                <Alert severity="warning" sx={{ mb: 1 }}>
                  {plural(preview.withErrors, 'linha tem erro', 'linhas têm erro')}. Corrija a planilha e envie de novo, ou importe só as linhas corretas.
                </Alert>
                <Table size="small" aria-label="Linhas com erro">
                  <TableHead><TableRow><TableCell sx={{ width: 90 }}>Linha</TableCell><TableCell>O que corrigir</TableCell></TableRow></TableHead>
                  <TableBody>
                    {preview.rows.filter(row => row.action === 'ERROR').slice(0, MAX_ERROR_LINES).map(row => (
                      <TableRow key={row.line}><TableCell>{row.line}</TableCell><TableCell>{row.errors.join('; ')}</TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
                {preview.withErrors > MAX_ERROR_LINES && <Typography color="text.secondary" sx={{ mt: 1 }}>Mostrando as primeiras {MAX_ERROR_LINES} linhas com erro.</Typography>}
              </>
            ) : <Alert severity="success">Tudo certo para importar.</Alert>}
          </Box>
        )}

        {step === 3 && result && (
          <Box>
            <Alert severity="success" sx={{ mb: 2 }}>Importação concluída.</Alert>
            <Typography component="ul" sx={{ mt: 0 }}>{summary(kind, result).slice(0, 3).map(line => <li key={line}>{line}</li>)}</Typography>
            <Typography sx={{ mt: 1 }}>
              <Link component={RouterLink} to={text.list.to} onClick={onClose}>{text.list.label}</Link>
              {isAdmin && <> · <Link component={RouterLink} to="/atividades" onClick={onClose}>Ver em Atividades</Link></>}
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {step < 3 && <Button color="inherit" onClick={onClose} disabled={busy}>Cancelar</Button>}
        {(step === 1 || step === 2) && <Button color="inherit" onClick={() => { setProblem(null); setStep(step - 1) }} disabled={busy}>Voltar</Button>}
        {step === 1 && <Button variant="contained" disabled={missing.length > 0} loading={check.isPending} onClick={() => check.mutate()}>Avançar</Button>}
        {step === 2 && preview && preview.withErrors > 0 && (
          <Button variant="outlined" disabled={preview.toCreate + preview.toUpdate === 0} loading={run.isPending} onClick={() => run.mutate(true)}>
            Importar mesmo assim, ignorando as linhas com erro
          </Button>
        )}
        {step === 2 && preview && preview.withErrors === 0 && <Button variant="contained" loading={run.isPending} onClick={() => run.mutate(false)}>Importar</Button>}
        {step === 3 && <Button variant="contained" onClick={onClose}>Fechar</Button>}
      </DialogActions>
    </Dialog>
  )
}
