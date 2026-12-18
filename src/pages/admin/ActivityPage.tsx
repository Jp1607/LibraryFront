import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/requests'
import LDateField from '../../components/inputs/LDateField'
import LSearchField from '../../components/inputs/LSearchField'
import LSelect from '../../components/inputs/LSelect'
import LPage from '../../components/layoutComponents/LPage'
import LTable from '../../components/tables/LTable'
import { useListState } from '../../components/tables/useListState'
import type { ActivityEntry, Page, StaffUser } from '../../types/api'
import { formatDateTime } from '../../utils/format'

const TYPES = [
  ['BORROW', 'Empréstimo'], ['RETURN', 'Devolução'], ['RENEW', 'Renovação'], ['LOSS', 'Perda'], ['NEW', 'Cadastro'], ['EDIT', 'Edição'], ['REMOVE', 'Exclusão'],
  ['STATE', 'Mudança de situação'], ['MERGE', 'União de cadastros'], ['IMPORT', 'Importação'], ['RESERVE', 'Reserva'], ['CANCEL', 'Cancelamento'], ['PASSWORD', 'Senha'], ['OTHER', 'Outros'],
].map(([value, label]) => ({ value, label }))

export default function ActivityPage() {
  const list = useListState('occurredAt,desc')
  const users = useQuery({ queryKey: ['users'], queryFn: () => api.get<StaffUser[]>('/users') })
  const query = { q: list.get('q'), activity: list.get('tipo'), userId: list.get('usuario'), from: list.get('de'), to: list.get('ate'), ...list.paging }
  const entries = useQuery({ queryKey: ['activities', query], queryFn: () => api.get<Page<ActivityEntry>>('/activities', query), placeholderData: previous => previous })
  return (
    <LPage title="Atividades" subtitle="Quem fez o quê no sistema.">
      <LTable caption="Atividades" query={entries} list={list} empty={{ title: 'Nenhuma atividade encontrada', hint: 'Mude os filtros para ver outros registros.' }}
        filters={<>
          <LSearchField label="Procurar no texto" value={list.get('q')} onSearch={q => list.set({ q })} />
          <LSelect label="Usuário" any="Todos" value={users.data ? list.get('usuario') : ''} options={(users.data ?? []).map(user => ({ value: String(user.id), label: user.username }))} onChange={usuario => list.set({ usuario })} />
          <LSelect label="Tipo" any="Todos" value={list.get('tipo')} options={TYPES} onChange={tipo => list.set({ tipo })} />
          <LDateField label="De" value={list.get('de')} onChange={de => list.set({ de })} />
          <LDateField label="Até" value={list.get('ate')} onChange={ate => list.set({ ate })} />
        </>}
        columns={[
          { label: 'Quando', sort: 'occurredAt', render: entry => formatDateTime(entry.occurredAt) },
          { label: 'Quem', render: entry => entry.username ?? 'Sistema' },
          { label: 'O que aconteceu', render: entry => entry.summary ?? [entry.activityLabel, entry.bookTitle, entry.studentName].filter(Boolean).join(' · ') },
        ]} />
    </LPage>
  )
}
