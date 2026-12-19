import LDateField from './LDateField'
import LSelect from './LSelect'
import { PRESET_LABELS, type Preset } from '../../utils/period'

interface Props {
  preset: Preset
  from: string
  to: string
  presets?: Preset[]
  label?: string
  size?: 'small' | 'medium'
  onPreset: (preset: Preset) => void
  onFrom: (value: string) => void
  onTo: (value: string) => void
}

/** Este ano / Ano passado / Este mês / Personalizado (two dd/mm/aaaa fields). */
export default function LPeriodSelect({ preset, from, to, presets = ['ano', 'passado', 'mes', 'custom'], label = 'Período', size, onPreset, onFrom, onTo }: Props) {
  return (
    <>
      <LSelect label={label} size={size} value={preset} options={presets.map(value => ({ value, label: PRESET_LABELS[value] }))} onChange={value => onPreset(value as Preset)} />
      {preset === 'custom' && <>
        <LDateField label="De" size={size} value={from} onChange={onFrom} />
        <LDateField label="Até" size={size} value={to} onChange={onTo} />
      </>}
    </>
  )
}
