import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import type { Loan, LoanOutcome, ReturnResult } from '../../types/api'
import { formatDate } from '../../utils/format'
import { useFeedback } from '../feedback/feedback'

/** The next reader in line must be called: that matters more than "returned". */
export function returnMessage({ loan, nextReservation: next }: ReturnResult) {
  return next
    ? `“${loan.bookTitle}” devolvido. Separe para ${next.studentName}${next.classGroup ? ` (${next.classGroup})` : ''}, que está na fila.`
    : `“${loan.bookTitle}” devolvido por ${loan.studentName}.`
}

const QUESTIONS: Record<LoanOutcome, { title: string; confirmLabel: string; danger?: boolean; message: (loan: Loan) => string }> = {
  RETURNED: { title: 'Registrar devolução?', confirmLabel: 'Devolver', message: loan => `“${loan.bookTitle}” (código ${loan.patrimonialNumber}), com ${loan.studentName}.` },
  DAMAGED: { title: 'Devolver como danificado?', confirmLabel: 'Devolver danificado', message: loan => `“${loan.bookTitle}” volta, mas fica fora de circulação até alguém mudar a situação dele.` },
  LOST: { title: 'Registrar perda?', confirmLabel: 'Registrar perda', danger: true, message: loan => `O empréstimo de ${loan.studentName} é encerrado e “${loan.bookTitle}” (código ${loan.patrimonialNumber}) consta como perdido. Não conta como livro lido.` },
}

export function useLoanActions() {
  const { confirm } = useFeedback()
  const close = useAction(({ loan, outcome }: { loan: Loan; outcome: LoanOutcome }) => api.post<ReturnResult>(`/loans/${loan.id}/return`, { outcome }),
    { success: (result, { outcome }) => outcome === 'LOST' ? `Perda de “${result.loan.bookTitle}” registrada.` : returnMessage(result) })
  const renew = useAction((loan: Loan) => api.post<Loan>(`/loans/${loan.id}/renew`),
    { success: loan => `“${loan.bookTitle}” renovado até ${formatDate(loan.dueDate)}.` })
  return {
    busy: close.isPending || renew.isPending,
    renew: (loan: Loan) => renew.mutate(loan),
    giveBack: async (loan: Loan, outcome: LoanOutcome = 'RETURNED') => {
      const { message, ...question } = QUESTIONS[outcome]
      if (await confirm({ ...question, message: message(loan) })) close.mutate({ loan, outcome })
    },
  }
}
