import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { api } from '../../api/requests'
import LPage from '../../components/layoutComponents/LPage'
import LErrorState from '../../components/states/LErrorState'
import type { StudentDetail } from '../../types/api'
import StudentForm from './StudentForm'

export default function StudentFormPage() {
  const { id } = useParams()
  const reader = useQuery({ queryKey: ['students', Number(id)], queryFn: () => api.get<StudentDetail>(`/students/${id}`), enabled: !!id })
  return (
    <LPage title={id ? 'Editar leitor' : 'Novo leitor'} back={id ? { to: `/leitores/${id}`, label: 'Leitor' } : { to: '/leitores', label: 'Leitores' }} narrow>
      {reader.isError && <LErrorState error={reader.error} />}
      {(!id || reader.data) && <StudentForm key={id ?? 'new'} detail={reader.data} />}
    </LPage>
  )
}
