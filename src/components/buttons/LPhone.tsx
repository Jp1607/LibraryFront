import Link from '@mui/material/Link'
import { formatPhone } from '../../utils/format'

export default function LPhone({ contact }: { contact: string | null | undefined }) {
  return contact ? <Link href={`tel:${contact}`} sx={{ whiteSpace: 'nowrap' }}>{formatPhone(contact)}</Link> : null
}
