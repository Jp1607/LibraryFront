import type { ImportField } from '../../types/api'

/** File column index -> id of the field it feeds ('' = not imported). */
export type Links = Record<number, string>

export function fromSuggestions(suggestions: Record<string, number[]>): Links {
  const links: Links = {}
  for (const [field, indexes] of Object.entries(suggestions)) for (const index of indexes) links[index] = field
  return links
}

/** A field that takes one column only can't be picked in a second column. */
export function isTaken(links: Links, fields: ImportField[], column: number, fieldId: string) {
  const field = fields.find(f => f.id === fieldId)
  if (!field || field.multi) return false
  return Object.entries(links).some(([index, id]) => Number(index) !== column && id === fieldId)
}

export function choose(links: Links, fields: ImportField[], column: number, fieldId: string): Links {
  if (fieldId && isTaken(links, fields, column, fieldId)) return links
  return { ...links, [column]: fieldId }
}

export function missingRequired(links: Links, fields: ImportField[]) {
  const used = new Set(Object.values(links))
  return fields.filter(f => f.required && !used.has(f.id))
}

/** field id -> column indexes, as the server wants it. */
export function toMapping(links: Links): Record<string, number[]> {
  const mapping: Record<string, number[]> = {}
  for (const [index, id] of Object.entries(links)) {
    if (id) (mapping[id] ??= []).push(Number(index))
  }
  return mapping
}
