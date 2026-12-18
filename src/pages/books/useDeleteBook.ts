import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import { useFeedback } from '../../components/feedback/feedback'
import type { Book } from '../../types/api'

export function useDeleteBook(onDeleted?: () => void) {
  const { confirm } = useFeedback()
  const remove = useAction((book: Book) => api.delete(`/books/${book.id}`), {
    success: (_, book) => `“${book.title}” foi excluído do acervo.`,
    onSuccess: onDeleted,
  })
  return async (book: Book) => {
    const sure = await confirm({
      title: `Excluir “${book.title}”?`,
      message: book.totalCopies > 1 ? `Os ${book.totalCopies} exemplares saem do acervo. O histórico de empréstimos é mantido.` : 'O livro sai do acervo. O histórico de empréstimos é mantido.',
      confirmLabel: 'Excluir',
      danger: true,
    })
    if (sure) remove.mutate(book)
  }
}
