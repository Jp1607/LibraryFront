import AutoStoriesIcon from '@mui/icons-material/AutoStories'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAppInfo } from '../../api/queries'
import { useAuth } from '../../auth/auth'
import { MENU } from '../../routes/menu'

export default function LSideBar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { user, isAdmin, logout } = useAuth()
  const info = useAppInfo()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const name = user.displayName ?? user.username

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 2.25 }}>
        <Avatar variant="rounded" sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}><AutoStoriesIcon fontSize="small" /></Avatar>
        <Typography sx={{ fontWeight: 650, lineHeight: 1.25 }}>{info.data?.libraryName ?? 'Biblioteca'}</Typography>
      </Box>
      <Box component="nav" aria-label="Principal" sx={{ flex: 1, overflowY: 'auto', px: 1 }}>
        {MENU.filter(group => isAdmin || !group.admin).map(group => (
          <List key={group.title ?? 'main'} disablePadding dense={!!group.title} sx={{ mb: 2 }}
            subheader={group.title && <Typography sx={{ px: 1.5, py: 0.5, fontSize: '0.75rem', fontWeight: 600, color: 'text.secondary' }}>{group.title}</Typography>}>
            {group.items.map(({ to, label, Icon }) => {
              const selected = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
              return (
                <ListItemButton key={to} component={Link} to={to} onClick={onNavigate} selected={selected} aria-current={selected ? 'page' : undefined}
                  sx={{ borderRadius: 1.5, mb: 0.25, py: group.title ? 0.5 : 1, '&.Mui-selected': { color: 'primary.dark', '& .MuiListItemIcon-root': { color: 'primary.main' } } }}>
                  <ListItemIcon sx={{ minWidth: 36 }}><Icon fontSize="small" /></ListItemIcon>
                  <ListItemText primary={label} slotProps={{ primary: { sx: { fontSize: group.title ? '0.875rem' : '0.9375rem', fontWeight: selected ? 650 : group.title ? 400 : 500 } } }} />
                </ListItemButton>
              )
            })}
          </List>
        ))}
      </Box>
      <ButtonBase onClick={event => setAnchor(event.currentTarget)} aria-haspopup="menu" aria-label={`Conta de ${name}`}
        sx={{ justifyContent: 'flex-start', gap: 1.5, p: 2, borderTop: 1, borderColor: 'divider', textAlign: 'left' }}>
        <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem', bgcolor: '#E3F2E9', color: 'primary.dark', fontWeight: 650 }}>{name.charAt(0).toUpperCase()}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontSize: '0.875rem', fontWeight: 600 }}>{name}</Typography>
          <Typography noWrap sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{isAdmin ? 'Administrador' : 'Bibliotecário'}</Typography>
        </Box>
      </ButtonBase>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <MenuItem component={Link} to="/minha-conta" onClick={() => { setAnchor(null); onNavigate?.() }}>Trocar minha senha</MenuItem>
        <MenuItem onClick={logout}>Sair</MenuItem>
        {info.data?.version && (
          <Typography component="li" role="none" sx={{ px: 2, pt: 1, fontSize: '0.75rem', color: 'text.secondary' }}>
            Versão {info.data.version}
          </Typography>
        )}
      </Menu>
    </Box>
  )
}
