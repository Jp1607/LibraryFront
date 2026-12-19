import AddIcon from '@mui/icons-material/Add'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { api } from '../api/requests'
import { useAuth } from '../auth/auth'
import LLink from '../components/buttons/LLink'
import LLinkButton from '../components/buttons/LLinkButton'
import LPhone from '../components/buttons/LPhone'
import LPage from '../components/layoutComponents/LPage'
import LSection from '../components/layoutComponents/LSection'
import LErrorState from '../components/states/LErrorState'
import { LLoanStatus } from '../components/status/LStatus'
import LRows from '../components/tables/LRows'
import type { Dashboard, ReaderCount } from '../types/api'
import { plural } from '../utils/format'

function Tile({ to, label, value, note, alert }: { to: string; label: string; value: number | undefined; note: ReactNode; alert?: boolean }) {
  return (
    <Paper variant="outlined" component={Link} to={to}
      sx={{ p: 2.5, color: 'inherit', textDecoration: 'none', ...(alert && { borderColor: '#E3B5B2' }), '&:hover': { borderColor: alert ? 'error.main' : 'primary.main' }, '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 } }}>
      <Typography sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>{label}</Typography>
      <Typography sx={{ fontSize: '2rem', fontWeight: 650, lineHeight: 1.3, color: alert ? 'error.main' : 'text.primary' }}>
        {value === undefined ? <Skeleton width={64} /> : value.toLocaleString('pt-BR')}
      </Typography>
      <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', minHeight: '1.25rem' }}>{note}</Typography>
    </Paper>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<Dashboard>('/dashboard') })
  const d = dashboard.data
  const best = useQuery({ queryKey: ['reports', 'readers', 'dashboard'], queryFn: () => api.get<ReaderCount[]>('/reports/readers', { top: 5 }) })
  return (
    <LPage title={`Olá, ${user.displayName ?? user.username}`}
      subtitle={d && `Hoje: ${plural(d.loansToday, 'empréstimo', 'empréstimos')} e ${plural(d.returnsToday, 'devolução', 'devoluções')}.`}
      actions={<>
        <LLinkButton to="/emprestar" variant="contained">Emprestar</LLinkButton>
        <LLinkButton to="/emprestar?aba=devolver" variant="outlined">Devolver</LLinkButton>
        <LLinkButton to="/acervo/novo" startIcon={<AddIcon />}>Livro</LLinkButton>
        <LLinkButton to="/leitores/novo" startIcon={<AddIcon />}>Leitor</LLinkButton>
      </>}>
      {dashboard.isError && <Box sx={{ mb: 3 }}><LErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} /></Box>}
      {!!d?.copiesToReview && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {plural(d.copiesToReview, 'livro veio', 'livros vieram')} do sistema antigo com algo a conferir (código repetido ou faltando). <LLink to="/acervo?conferir=sim">Ver a lista</LLink>
        </Alert>
      )}
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr 1fr', lg: 'repeat(4, 1fr)' }, mb: 3 }}>
        <Tile to="/relatorios/emprestados" label="Emprestados agora" value={d?.activeLoans} note={d && `${d.availableCopies.toLocaleString('pt-BR')} disponíveis para emprestar`} />
        <Tile to="/relatorios/atrasos" label="Em atraso" value={d?.overdueLoans} alert={!!d?.overdueLoans} note={d && (d.overdueLoans ? 'Ver quem precisa devolver' : 'Tudo em dia')} />
        <Tile to="/acervo" label="Livros no acervo" value={d?.copies} note={d && plural(d.titles, 'obra diferente', 'obras diferentes')} />
        <Tile to="/leitores" label="Leitores" value={d?.activeStudents} note="cadastros ativos" />
      </Box>
      <LSection title="Maiores atrasos" flush actions={!!d?.overdueLoans && <LLinkButton to="/relatorios/atrasos" size="small">Ver todos</LLinkButton>}>
        <LRows caption="Maiores atrasos" rows={d?.topOverdue.map(row => ({ ...row, id: row.loan.id }))} empty={{ title: 'Nenhum livro em atraso', hint: 'Quando algum prazo passar, o leitor aparece aqui com o telefone.' }}
          columns={[
            { label: 'Leitor', render: row => <LLink to={`/leitores/${row.loan.studentId}`}>{row.loan.studentName}</LLink> },
            { label: 'Turma', render: row => row.loan.classGroup },
            { label: 'Livro', render: row => row.loan.bookTitle },
            { label: 'Atraso', render: row => <LLoanStatus loan={row.loan} /> },
            { label: 'Telefone', render: row => row.studentContact || row.guardianContact ? (
              <>
                <LPhone contact={row.studentContact ?? row.guardianContact} />
                {!row.studentContact && <Typography variant="body2" color="text.secondary">{row.guardianName}</Typography>}
              </>
            ) : null },
          ]} />
      </LSection>
      <LSection title="Melhores leitores do ano" flush actions={<LLinkButton to="/relatorios/livros-lidos" size="small">Ver ranking</LLinkButton>}>
        <LRows caption="Melhores leitores do ano" rows={best.data?.map(row => ({ ...row, id: row.studentId }))} empty={{ title: 'Ninguém devolveu livros este ano', hint: 'Cada título devolvido conta uma vez para o leitor.' }}
          columns={[
            { label: 'Posição', render: row => `${row.position}º` },
            { label: 'Leitor', render: row => <LLink to={`/leitores/${row.studentId}`}>{row.fullName}</LLink> },
            { label: 'Turma', render: row => row.classGroup },
            { label: 'Livros lidos', render: row => row.booksRead },
          ]} />
      </LSection>
    </LPage>
  )
}
