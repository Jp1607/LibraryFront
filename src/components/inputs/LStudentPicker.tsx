import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState, type Ref } from 'react'
import { api } from '../../api/requests'
import type { Page, Student } from '../../types/api'

interface Props {
  value: Student | null
  onChange: (student: Student | null) => void
  inputRef?: Ref<HTMLInputElement>
  autoFocus?: boolean
}

/** Finds an active reader by name, class or registration number; Enter takes the first match. */
export default function LStudentPicker({ value, onChange, inputRef, autoFocus }: Props) {
  const [text, setText] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), 200)
    return () => clearTimeout(timer)
  }, [text])
  const typing = text.trim() !== '' && text !== value?.fullName
  const ready = typing && search === text.trim()
  const students = useQuery({
    queryKey: ['students', 'picker', search],
    queryFn: () => api.get<Page<Student>>('/students', { q: search, active: true, size: 8, sort: 'fullName' }),
    enabled: ready,
  })
  return (
    <Autocomplete value={value} options={ready ? students.data?.rows ?? [] : []} filterOptions={all => all} autoHighlight
      loading={typing && !students.isSuccess} loadingText="Procurando…"
      noOptionsText={ready && students.isSuccess ? 'Nenhum leitor encontrado' : 'Digite o nome do leitor'}
      onChange={(_, student) => onChange(student)} inputValue={text} onInputChange={(_, next) => setText(next)}
      getOptionLabel={student => student.fullName} getOptionKey={student => student.id} isOptionEqualToValue={(a, b) => a.id === b.id}
      renderOption={({ key, ...props }, student) => (
        <Box component="li" key={key} {...props}>
          <Box>
            <Typography>{student.fullName}</Typography>
            <Typography variant="body2" color="text.secondary">
              {[student.classGroup ? `Turma ${student.classGroup}` : 'Sem turma', student.registrationNumber && `Matrícula ${student.registrationNumber}`].filter(Boolean).join(' · ')}
            </Typography>
          </Box>
        </Box>
      )}
      renderInput={params => <TextField {...params} inputRef={inputRef} autoFocus={autoFocus} label="Leitor" placeholder="Nome, turma ou matrícula" />} />
  )
}
