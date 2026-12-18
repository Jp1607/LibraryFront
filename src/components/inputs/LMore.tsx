import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

/** Optional fields, closed until somebody wants them (or until there is something in them). */
export default function LMore({ filled, children }: { filled: boolean; children: ReactNode }) {
  return (
    <Accordion variant="outlined" disableGutters defaultExpanded={filled} sx={{ '&::before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="h3" component="span">Mais informações</Typography>
        <Typography component="span" color="text.secondary" sx={{ ml: 1 }}>(opcional)</Typography>
      </AccordionSummary>
      <AccordionDetails><Stack spacing={2.5} sx={{ pt: 0.5 }}>{children}</Stack></AccordionDetails>
    </Accordion>
  )
}
