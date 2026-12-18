import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form'
import type { ApiError } from '../../api/requests'

/**
 * Shows the refusals of the server under the field they talk about.
 *
 * @param fields server name -> form name (the server says "contact", "copies[0].shelf"...)
 * @return false when no refusal belongs to a field of the form
 */
export function showServerErrors<T extends FieldValues>(error: ApiError, setError: UseFormSetError<T>, fields: Record<string, FieldPath<T>>) {
  let shown = 0
  for (const { field, message } of error.fields) {
    const name = fields[field] ?? Object.entries(fields).find(([server]) => field.startsWith(`${server}[`))?.[1]
    if (name) setError(name, { message }, { shouldFocus: shown++ === 0 })
  }
  return shown > 0
}
