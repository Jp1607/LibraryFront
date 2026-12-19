import AssessmentIcon from '@mui/icons-material/AssessmentOutlined'
import DashboardIcon from '@mui/icons-material/SpaceDashboardOutlined'
import GroupIcon from '@mui/icons-material/GroupOutlined'
import HistoryIcon from '@mui/icons-material/History'
import SettingsIcon from '@mui/icons-material/SettingsOutlined'
import ListIcon from '@mui/icons-material/ListAlt'
import ManageIcon from '@mui/icons-material/ManageAccountsOutlined'
import MenuBookIcon from '@mui/icons-material/MenuBookOutlined'
import SwapIcon from '@mui/icons-material/SwapHoriz'
import type SvgIcon from '@mui/material/SvgIcon'

interface MenuGroup {
  /** The main group has no title: it is what everybody uses every day. */
  title?: string
  admin?: boolean
  items: { to: string; label: string; Icon: typeof SvgIcon }[]
}

export const MENU: MenuGroup[] = [
  {
    items: [
      { to: '/', label: 'Início', Icon: DashboardIcon },
      { to: '/emprestar', label: 'Empréstimo e devolução', Icon: SwapIcon },
      { to: '/acervo', label: 'Acervo', Icon: MenuBookIcon },
      { to: '/leitores', label: 'Leitores', Icon: GroupIcon },
      { to: '/relatorios', label: 'Relatórios', Icon: AssessmentIcon },
    ],
  },
  { title: 'Mais', items: [{ to: '/emprestimos', label: 'Todos os empréstimos', Icon: ListIcon }] },
  {
    title: 'Administração',
    admin: true,
    items: [
      { to: '/usuarios', label: 'Usuários', Icon: ManageIcon },
      { to: '/configuracoes', label: 'Configurações', Icon: SettingsIcon },
      { to: '/atividades', label: 'Atividades', Icon: HistoryIcon },
    ],
  },
]
