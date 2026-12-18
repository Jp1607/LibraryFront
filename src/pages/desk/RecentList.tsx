import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { Loan } from '../../types/api'

/** What was done at this desk since the screen was opened. */
export default function RecentList({ title, loans, describe }: { title: string; loans: Loan[]; describe: (loan: Loan) => string }) {
  if (loans.length === 0) return null
  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h3">{title}</Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 0.5 }}>
        {loans.map(loan => (
          <Box component="li" key={loan.id} sx={{ py: 1, borderTop: 1, borderColor: 'divider', fontSize: '0.9375rem' }}>
            <strong>{loan.bookTitle}</strong> ({loan.patrimonialNumber}) · {loan.studentName}{loan.classGroup && `, ${loan.classGroup}`} · {describe(loan)}
          </Box>
        ))}
      </Box>
    </Box>
  )
}
