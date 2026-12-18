import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import { useAuth } from '../../auth/auth'
import { useFeedback } from '../../components/feedback/feedback'
import LPage from '../../components/layoutComponents/LPage'
import LErrorState from '../../components/states/LErrorState'
import { LChip } from '../../components/status/LStatus'
import LRows from '../../components/tables/LRows'
import type { StaffUser } from '../../types/api'
import UserDialog from './UserDialog'
import ResetPasswordDialog from './ResetPasswordDialog'

export default function UsersPage() {
  const { user: me } = useAuth()
  const { confirm } = useFeedback()
  const users = useQuery({ queryKey: ['users'], queryFn: () => api.get<StaffUser[]>('/users') })
  const [editing, setEditing] = useState<StaffUser | 'new' | null>(null)
  const [resetting, setResetting] = useState<StaffUser | null>(null)
  const changeState = useAction((user: StaffUser) => api.put<StaffUser>(`/users/${user.id}`, { displayName: user.displayName, role: user.role, active: !user.active }),
    { success: user => user.active ? `${user.username} pode entrar de novo.` : `${user.username} foi desativado e desconectado.` })
  const toggle = async (user: StaffUser) => {
    if (!user.active || await confirm({ title: `Desativar ${user.username}?`, message: 'A pessoa é desconectada na hora e não consegue mais entrar. O histórico dela é mantido.', confirmLabel: 'Desativar', danger: true })) changeState.mutate(user)
  }
  return (
    <LPage title="Usuários" subtitle="Quem trabalha na biblioteca e entra no sistema." actions={<Button variant="contained" onClick={() => setEditing('new')}>Novo usuário</Button>}>
      <Paper variant="outlined">
        {users.isError ? <LErrorState error={users.error} onRetry={() => void users.refetch()} /> : (
          <LRows caption="Usuários" rows={users.data} empty={{ title: 'Nenhum usuário' }}
            columns={[
              { label: 'Login', render: user => <strong>{user.username}</strong> },
              { label: 'Nome', render: user => user.displayName },
              { label: 'Perfil', render: user => user.role === 'ADMIN' ? 'Administrador' : 'Bibliotecário' },
              { label: 'Situação', render: user => !user.active ? <LChip tone="neutral" label="Inativo" /> : !user.hasPassword ? <LChip tone="warning" label="Sem senha" /> : user.mustChangePassword ? <LChip tone="warning" label="Senha temporária" /> : <LChip tone="good" label="Ativo" /> },
              { label: 'Ações', kind: 'actions', render: user => (
                <Stack direction="row" useFlexGap sx={{ justifyContent: { md: 'flex-end' }, flexWrap: 'wrap' }}>
                  <Button size="small" aria-label={`Editar ${user.username}`} onClick={() => setEditing(user)}>Editar</Button>
                  {user.id !== me.id && <Button size="small" aria-label={`Redefinir senha de ${user.username}`} onClick={() => setResetting(user)}>Redefinir senha</Button>}
                  {user.id !== me.id && <Button size="small" color="inherit" aria-label={`${user.active ? 'Desativar' : 'Reativar'} ${user.username}`} onClick={() => void toggle(user)}>{user.active ? 'Desativar' : 'Reativar'}</Button>}
                </Stack>
              ) },
            ]} />
        )}
      </Paper>
      {editing && <UserDialog user={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {resetting && <ResetPasswordDialog user={resetting} onClose={() => setResetting(null)} />}
    </LPage>
  )
}
