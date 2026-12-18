import { describe, expect, it } from 'vitest'
import { describePeriod, formatDate, formatPhone, plural } from './format'

describe('format', () => {
  it('shows dates as dd/mm/aaaa without moving them across time zones', () => {
    expect(formatDate('2026-12-31')).toBe('31/12/2026')
    expect(formatDate('2026-01-01T00:30:00')).toBe('01/01/2026')
    expect(formatDate(null)).toBe('—')
  })

  it('shows Brazilian phones with area code', () => {
    expect(formatPhone('+5511987654321')).toBe('(11) 98765-4321')
    expect(formatPhone('1133334444')).toBe('(11) 3333-4444')
    expect(formatPhone('ramal 12')).toBe('ramal 12')
  })

  it('writes counts and periods in Portuguese', () => {
    expect(plural(1, 'livro', 'livros')).toBe('1 livro')
    expect(plural(1200, 'livro', 'livros')).toBe('1.200 livros')
    expect(describePeriod('2026-03-01', '2026-03-31')).toBe('de 01/03/2026 a 31/03/2026')
    expect(describePeriod('', '2026-03-31')).toBe('até 31/03/2026')
  })
})
