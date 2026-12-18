import MenuItem from '@mui/material/MenuItem'
import TextField, { type TextFieldProps } from '@mui/material/TextField'

type Props = Omit<TextFieldProps, 'select' | 'onChange' | 'value'> & {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
  /** Label of the empty option; leave out when a choice is mandatory. */
  any?: string
}

export default function LSelect({ value, options, onChange, any, ...rest }: Props) {
  return (
    <TextField {...rest} select value={value} onChange={event => onChange(event.target.value)}
      slotProps={{ inputLabel: any ? { shrink: true } : undefined, select: { displayEmpty: !!any } }}>
      {any && <MenuItem value="">{any}</MenuItem>}
      {options.map(option => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}
    </TextField>
  )
}
