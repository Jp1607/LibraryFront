import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LDateField, { brToIso, maskDate } from './LDateField'

describe('LDateField', () => {
  const language = Object.getOwnPropertyDescriptor(window.navigator, 'language')
  beforeEach(() => {
    Object.defineProperty(window.navigator, 'language', { value: 'en-US', configurable: true })
  })
  afterEach(() => {
    if (language) Object.defineProperty(window.navigator, 'language', language)
    else Reflect.deleteProperty(window.navigator, 'language')
  })

  it('shows dd/mm/aaaa even when the browser language is en-US', () => {
    render(<LDateField label="De" value="2026-12-28" onChange={() => {}} />)
    expect(navigator.language).toBe('en-US')
    expect(screen.getByLabelText('De')).toHaveValue('28/12/2026')
  })

  it('accepts typed digits as dd/mm/aaaa and reports an ISO date', async () => {
    const onChange = vi.fn()
    render(<LDateField label="De" value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('De'), '03122026')
    expect(screen.getByLabelText('De')).toHaveValue('03/12/2026')
    expect(onChange).toHaveBeenLastCalledWith('2026-12-03')
  })

  it('rejects a date that does not exist, in pt-BR', async () => {
    const onChange = vi.fn()
    render(<LDateField label="De" value="" onChange={onChange} />)
    await userEvent.type(screen.getByLabelText('De'), '31022026')
    expect(screen.getByText('Data inválida. Use dd/mm/aaaa.')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('helpers', () => {
    expect(maskDate('1a2b')).toBe('12')
    expect(brToIso('29/02/2028')).toBe('2028-02-29')
    expect(brToIso('29/02/2027')).toBeNull()
  })
})
