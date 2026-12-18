import { useClassGroups } from '../../api/queries'
import LSelect from './LSelect'

/** Filter by the classes that have readers. */
export default function LClassSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const classes = useClassGroups()
  const known = classes.data ?? (value ? [value] : [])
  return <LSelect label="Turma" any="Todas" value={value} options={known.map(name => ({ value: name, label: name }))} onChange={onChange} />
}
