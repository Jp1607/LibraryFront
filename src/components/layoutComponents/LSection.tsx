import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useId, type ReactNode } from 'react'

interface Props {
  title: string
  actions?: ReactNode
  children: ReactNode
  /** Tables touch the border of the card; everything else needs room. */
  flush?: boolean
}

export default function LSection({ title, actions, children, flush }: Props) {
  const id = useId()
  return (
    <Paper variant="outlined" component="section" aria-labelledby={id} sx={{ mb: 3, overflow: 'hidden' }}>
      <Stack direction="row" useFlexGap spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', px: 2.5, pt: 2, pb: 1.5 }}>
        <Typography id={id} variant="h2">{title}</Typography>
        {actions}
      </Stack>
      <Box sx={flush ? undefined : { px: 2.5, pb: 2.5 }}>{children}</Box>
    </Paper>
  )
}
