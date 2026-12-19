import { useState } from 'react'
import TextField, { type TextFieldProps } from '@mui/material/TextField'

/** "2026-12-28" -> "28/12/2026" (empty stays empty). */
export function isoToBr(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : ''
}

/** "28/12/2026" -> "2026-12-28", or null when it is not a real calendar date. */
export function brToIso(text: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text)
  if (!match) return null
  const [, d, m, y] = match
  const date = new Date(Number(y), Number(m) - 1, Number(d))
  if (date.getFullYear() !== Number(y) || date.getMonth() !== Number(m) - 1 || date.getDate() !== Number(d)) return null
  return `${y}-${m}-${d}`
}

/** Keeps digits only and adds the slashes as the person types: 28122026 -> 28/12/2026. */
export function maskDate(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 2) return digits
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`
}

type Props = {
  label: string
  /** ISO yyyy-mm-dd, or '' */
  value: string
  /** Called with an ISO date, or '' when the field is emptied. Not called while the text is incomplete or invalid. */
  onChange: (value: string) => void
  size?: TextFieldProps['size']
  error?: boolean
  helperText?: string
  ariaLabel?: string
}

/**
 * The one date field of the app. It always shows and accepts dd/mm/aaaa, whatever language the browser or Windows uses
 * (a native date input follows the OS and showed mm/dd/yyyy on some PCs).
 */
export default function LDateField({ label, value, onChange, size, error, helperText, ariaLabel }: Props) {
  const [text, setText] = useState(isoToBr(value))
  const [lastValue, setLastValue] = useState(value)
  // The value changed from outside (reset, preset): show it, unless it is what the typed text already means.
  if (value !== lastValue) {
    setLastValue(value)
    if ((brToIso(text) ?? '') !== value) setText(isoToBr(value))
  }
  const complete = text.length === 10
  const invalid = complete && brToIso(text) === null

  function change(raw: string) {
    const masked = maskDate(raw)
    setText(masked)
    if (masked === '') {
      onChange('')
      return
    }
    const iso = brToIso(masked)
    if (iso) {
      onChange(iso)
    }
  }

  return (
    <TextField
      label={label} size={size} value={text} onChange={event => change(event.target.value)}
      placeholder="dd/mm/aaaa" error={error || invalid}
      helperText={invalid ? 'Data inválida. Use dd/mm/aaaa.' : helperText}
      slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 10, autoComplete: 'off', 'aria-label': ariaLabel ?? label }, inputLabel: { shrink: true } }}
    />
  )
}
