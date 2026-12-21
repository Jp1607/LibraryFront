import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/DeleteOutline'
import EditIcon from '@mui/icons-material/EditOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLink from '../../components/buttons/LLink'
import ImportButton from '../imports/ImportButton'
import LLinkButton from '../../components/buttons/LLinkButton'
import LPhone from '../../components/buttons/LPhone'
import LClassSelect from '../../components/inputs/LClassSelect'
import LSearchField from '../../components/inputs/LSearchField'
import LSelect from '../../components/inputs/LSelect'
import LPage from '../../components/layoutComponents/LPage'
import { LChip } from '../../components/status/LStatus'
import LTable from '../../components/tables/LTable'
import { useListState } from '../../components/tables/useListState'
import type { Page, Student } from '../../types/api'
import { plural } from '../../utils/format'
import { useDeleteReader } from './useDeleteReader'

export default function StudentListPage() {
  const list = useListState('fullName,asc')
  const [selected, setSelected] = useState<number[]>([])
  const state = list.get('situacao')
  const query = { q: list.get('q'), classGroup: list.get('turma'), active: state ? state === 'ativos' : null, ...list.paging }
  const readers = useQuery({ queryKey: ['students', query], queryFn: () => api.get<Page<Student>>('/students', query), placeholderData: previous => previous })
  const remove = useDeleteReader()
  const activate = useAction(() => api.patch<{ changed: number }>('/students/state', { ids: selected, active: true }), {
    success: ({ changed }) => `${plural(changed, 'leitor reativado', 'leitores reativados')}.`,
    onSuccess: () => setSelected([]),
  })
  const filtered = !!(list.get('q') || list.get('turma') || state)
  return (
    <LPage title="Leitores" actions={<><ImportButton kind="students" /><LLinkButton to="/leitores/novo" variant="contained" startIcon={<AddIcon />}>Novo leitor</LLinkButton></>}>
      {selected.length > 0 && (
        <Alert severity="info" sx={{ mb: 2 }} action={<Button size="small" color="inherit" loading={activate.isPending} onClick={() => activate.mutate()}>Reativar</Button>}>
          {plural(selected.length, 'leitor selecionado', 'leitores selecionados')}
        </Alert>
      )}
      <LTable caption="Leitores" query={readers} list={list}
        selection={state === 'inativos' ? { ids: selected, onChange: setSelected, label: reader => `Selecionar ${reader.fullName}` } : undefined}
        empty={filtered
          ? { title: 'Nenhum leitor encontrado', hint: 'Confira o nome ou mude os filtros.' }
          : { title: 'Ainda não há leitores', hint: 'Cadastre o primeiro para poder emprestar livros.', action: <LLinkButton to="/leitores/novo" variant="contained">Cadastrar leitor</LLinkButton> }}
        filters={<>
          <LSearchField label="Nome, turma ou matrícula" value={list.get('q')} onSearch={q => list.set({ q })} />
          <LClassSelect value={list.get('turma')} onChange={turma => list.set({ turma })} />
          <LSelect label="Situação" any="Todos" value={state} options={[{ value: 'ativos', label: 'Ativos' }, { value: 'inativos', label: 'Inativos' }]}
            onChange={situacao => { setSelected([]); list.set({ situacao }) }} />
        </>}
        columns={[
          { label: 'Nome', sort: 'fullName', render: reader => <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}><LLink to={`/leitores/${reader.id}`}>{reader.fullName}</LLink>{!reader.active && <LChip tone="neutral" label="Inativo" />}</Stack> },
          { label: 'Turma', sort: 'classGroup', render: reader => reader.classGroup },
          { label: 'Telefone', render: reader => reader.contact && <LPhone contact={reader.contact} /> },
          { label: 'Ações', kind: 'actions', render: reader => (
            <Stack direction="row" sx={{ justifyContent: { md: 'flex-end' } }}>
              <LLinkButton size="small" to={`/emprestar?leitor=${reader.id}`} disabled={!reader.active}>Emprestar</LLinkButton>
              <IconButton size="small" component={Link} to={`/leitores/${reader.id}/editar`} aria-label={`Editar ${reader.fullName}`}><EditIcon fontSize="small" /></IconButton>
              <IconButton size="small" aria-label={`Excluir ${reader.fullName}`} onClick={() => void remove(reader)}><DeleteIcon fontSize="small" /></IconButton>
            </Stack>
          ) },
        ]} />
    </LPage>
  )
}
