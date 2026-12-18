/** "2026-12-28" or "2026-12-28T10:00:00" -> "28/12/2026", without going through time zones. */
export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—'
  const [year, month, day] = iso.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)} ${iso.slice(11, 16)}`
}

export function formatPhone(contact: string | null | undefined) {
  if (!contact) return null
  const local = contact.startsWith('+55') ? contact.slice(3) : contact
  const match = /^(\d{2})(\d{4,5})(\d{4})$/.exec(local)
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : contact
}

export function plural(n: number, singular: string, pluralForm: string) {
  return `${n.toLocaleString('pt-BR')} ${n === 1 ? singular : pluralForm}`
}

/** A local date in the format of a date input. */
export function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Empty text means "no value" for the server. */
export function orNull(text: string | null | undefined) {
  return text?.trim() || null
}

/** "de 01/03/2026 a 31/03/2026" */
export function describePeriod(from: string, to: string) {
  if (from && to) return `de ${formatDate(from)} a ${formatDate(to)}`
  if (from) return `a partir de ${formatDate(from)}`
  return to ? `até ${formatDate(to)}` : ''
}
