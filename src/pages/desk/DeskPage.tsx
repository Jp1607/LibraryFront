import Paper from '@mui/material/Paper'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useSearchParams } from 'react-router'
import LPage from '../../components/layoutComponents/LPage'
import LendPanel from './LendPanel'
import ReturnPanel from './ReturnPanel'

export default function DeskPage() {
  const [params, setParams] = useSearchParams()
  const returning = params.get('aba') === 'devolver'
  return (
    <LPage title="Empréstimo e devolução">
      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Tabs value={returning ? 1 : 0} onChange={(_, tab: number) => setParams(tab ? { aba: 'devolver' } : {}, { replace: true })} aria-label="Operação" sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Emprestar" id="desk-tab-0" aria-controls="desk-panel" />
          <Tab label="Devolver" id="desk-tab-1" aria-controls="desk-panel" />
        </Tabs>
        <div role="tabpanel" id="desk-panel" aria-labelledby={`desk-tab-${returning ? 1 : 0}`}>
          {returning
            ? <ReturnPanel />
            : <LendPanel initialCode={params.get('codigo') ?? ''} initialReader={Number(params.get('leitor')) || null} onReturn={() => setParams({ aba: 'devolver' }, { replace: true })} />}
        </div>
      </Paper>
    </LPage>
  )
}
