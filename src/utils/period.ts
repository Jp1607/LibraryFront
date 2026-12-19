import { isoDate } from './format'

export type Preset = 'ano' | 'passado' | 'mes' | 'tudo' | 'custom'

export const PRESET_LABELS: Record<Preset, string> = {
  ano: 'Este ano',
  passado: 'Ano passado',
  mes: 'Este mês',
  tudo: 'Todo o período',
  custom: 'Personalizado',
}

/** The dates (yyyy-mm-dd, both included) of a preset. "tudo" has none; "custom" uses what the person typed. */
export function presetRange(preset: Preset, today: Date, custom: { from: string; to: string } = { from: '', to: '' }) {
  const year = today.getFullYear()
  switch (preset) {
    case 'ano': return { from: `${year}-01-01`, to: isoDate(today) }
    case 'passado': return { from: `${year - 1}-01-01`, to: `${year - 1}-12-31` }
    case 'mes': return { from: `${year}-${String(today.getMonth() + 1).padStart(2, '0')}-01`, to: isoDate(today) }
    case 'tudo': return { from: '', to: '' }
    case 'custom': return { from: custom.from || `${year}-01-01`, to: custom.to || isoDate(today) }
  }
}

export function parsePreset(value: string, fallback: Preset = 'ano'): Preset {
  return value in PRESET_LABELS ? value as Preset : fallback
}
