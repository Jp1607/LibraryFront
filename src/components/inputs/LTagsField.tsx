import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'
import { api } from '../../api/requests'

interface Props<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  helperText?: string
  source: '/authors' | '/categories'
}

/** One or more names (authors, genres): suggests the existing ones and accepts new ones. */
export default function LTagsField<T extends FieldValues>({ control, name, label, helperText, source }: Props<T>) {
  const [text, setText] = useState('')
  const options = useQuery({ queryKey: [source, text], queryFn: () => api.get<{ name: string }[]>(source, { q: text }), placeholderData: previous => previous })
  return (
    <Controller control={control} name={name} render={({ field, fieldState }) => {
      const names = field.value as string[]
      const change = (next: string[]) => field.onChange([...new Set(next.map(n => n.trim()).filter(Boolean))])
      return (
        <Autocomplete multiple freeSolo value={names} options={(options.data ?? []).map(o => o.name)} filterOptions={all => all} filterSelectedOptions
          onChange={(_, value) => change(value)} inputValue={text} onInputChange={(_, value) => setText(value)}
          onBlur={() => { // what was typed counts even without Enter
            if (text.trim()) {
              change([...names, text])
              setText('')
            }
            field.onBlur()
          }}
          renderInput={params => <TextField {...params} inputRef={field.ref} label={label} error={!!fieldState.error} helperText={fieldState.error?.message ?? helperText} />} />
      )
    }} />
  )
}
