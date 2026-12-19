import { describe, expect, it } from 'vitest'
import { presetRange } from './period'

describe('period presets', () => {
  const today = new Date(2026, 11, 19)
  it('covers the calendar year, last year, the month and a custom range', () => {
    expect(presetRange('ano', today)).toEqual({ from: '2026-01-01', to: '2026-12-19' })
    expect(presetRange('passado', today)).toEqual({ from: '2025-01-01', to: '2025-12-31' })
    expect(presetRange('mes', today)).toEqual({ from: '2026-12-01', to: '2026-12-19' })
    expect(presetRange('custom', today, { from: '2026-03-01', to: '2026-06-30' })).toEqual({ from: '2026-03-01', to: '2026-06-30' })
    expect(presetRange('tudo', today)).toEqual({ from: '', to: '' })
  })
})
