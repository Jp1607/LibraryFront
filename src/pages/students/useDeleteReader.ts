import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import { useFeedback } from '../../components/feedback/feedback'

interface Reader {
  id: number
  fullName: string
}

/** Asks, deletes and says why when it is refused (the reader still has a book). */
export function useDeleteReader(onDeleted?: () => void) {
  const { confirm } = useFeedback()
  const remove = useAction((reader: Reader) => api.delete(`/students/${reader.id}`), {
    success: (_, reader) => `Cadastro de ${reader.fullName} excluído.`,
    onSuccess: onDeleted,
  })
  return async (reader: Reader) => {
    const sure = await confirm({
      title: `Excluir ${reader.fullName}?`,
      message: 'Ficam guardados só o nome, a turma e os livros que esta pessoa leu, para os relatórios. '
        + 'Endereço, telefone, matrícula e responsáveis são apagados, e isso não pode ser desfeito.',
      confirmLabel: 'Excluir',
      danger: true,
    })
    if (sure) remove.mutate(reader)
  }
}
