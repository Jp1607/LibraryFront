import TextField from '@mui/material/TextField'

/** A native date input: keyboard, screen readers and phones already know it. */
export default function LDateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextField type="date" label={label} value={value} onChange={event => onChange(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />
}
