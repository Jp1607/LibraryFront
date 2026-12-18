import SearchIcon from '@mui/icons-material/Search'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { useEffect, useRef, useState } from 'react'

interface Props {
  label: string
  value: string
  onSearch: (text: string) => void
}

/** Searches while typing, after a short pause. */
export default function LSearchField({ label, value, onSearch }: Props) {
  const [text, setText] = useState(value)
  const search = useRef(onSearch)
  useEffect(() => {
    search.current = onSearch
  })
  useEffect(() => {
    if (text.trim() === value) return
    const timer = setTimeout(() => search.current(text.trim()), 300)
    return () => clearTimeout(timer)
  }, [text, value])
  return (
    <TextField label={label} type="search" value={text} onChange={event => setText(event.target.value)} sx={{ '&&': { flex: '2 1 260px' } }}
      slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }} />
  )
}
