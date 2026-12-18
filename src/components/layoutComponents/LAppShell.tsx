import MenuIcon from '@mui/icons-material/Menu'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Outlet } from 'react-router'
import { useAppInfo } from '../../api/queries'
import LSideBar from './LSideBar'

const WIDTH = 268

export default function LAppShell() {
  const [open, setOpen] = useState(false)
  const info = useAppInfo()
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', '@media print': { display: 'block' } }}>
      <AppBar position="fixed" elevation={0} sx={{ display: { xs: 'block', md: 'none' }, displayPrint: 'none', bgcolor: 'primary.main' }}>
        <Toolbar variant="dense">
          <IconButton edge="start" color="inherit" aria-label="Abrir menu" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
          <Typography sx={{ fontWeight: 650, ml: 1 }} noWrap>{info.data?.libraryName ?? 'Biblioteca'}</Typography>
        </Toolbar>
      </AppBar>
      <Drawer variant="temporary" open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' }, '& .MuiDrawer-paper': { width: WIDTH } }}>
        <LSideBar onNavigate={() => setOpen(false)} />
      </Drawer>
      <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, width: WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: WIDTH, borderColor: 'divider' }, '@media print': { display: 'none' } }}>
        <LSideBar />
      </Drawer>
      <Box component="main" sx={{ flex: 1, minWidth: 0, pt: { xs: 6, md: 0 }, '@media print': { pt: 0 } }}>
        {info.data?.demo && (
          <Box sx={{ bgcolor: 'warning.light', color: '#7A3B05', px: { xs: 2, md: 4 }, py: 0.75, fontSize: '0.8125rem', displayPrint: 'none' }}>
            Demonstração com dados inventados: tudo o que for feito aqui some quando o programa fechar.
          </Box>
        )}
        <Outlet />
      </Box>
    </Box>
  )
}
