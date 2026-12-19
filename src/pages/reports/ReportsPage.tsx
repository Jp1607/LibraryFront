import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Paper from '@mui/material/Paper'
import { Link } from 'react-router'
import LPage from '../../components/layoutComponents/LPage'

const REPORTS = [
  { to: '/relatorios/emprestados', title: 'Livros emprestados', text: 'Tudo o que está fora da biblioteca agora, com quem e até quando.' },
  { to: '/relatorios/atrasos', title: 'Atrasos na devolução', text: 'Quem passou do prazo, do maior atraso para o menor, com o telefone para ligar.' },
  { to: '/relatorios/livros-lidos', title: 'Melhores leitores', text: 'Ranking de quem mais leu no ano ou em outro período, por turma, para premiar os melhores.' },
]

export default function ReportsPage() {
  return (
    <LPage title="Relatórios" subtitle="Todos podem ser filtrados por turma e período, impressos em A4 ou abertos no Excel." narrow>
      <Paper variant="outlined">
        <List disablePadding>
          {REPORTS.map((report, index) => (
            <Box component="li" key={report.to} sx={{ listStyle: 'none', ...(index > 0 && { borderTop: 1, borderColor: 'divider' }) }}>
              <ListItemButton component={Link} to={report.to} sx={{ py: 2, px: 2.5 }}>
                <ListItemText primary={report.title} secondary={report.text} slotProps={{ primary: { sx: { fontWeight: 650 } } }} />
                <ChevronRightIcon color="action" />
              </ListItemButton>
            </Box>
          ))}
        </List>
      </Paper>
    </LPage>
  )
}
