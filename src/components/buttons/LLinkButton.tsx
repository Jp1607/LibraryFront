import Button, { type ButtonProps } from '@mui/material/Button'
import { Link } from 'react-router'

type Props = Omit<ButtonProps<typeof Link>, 'component'>

/** A button that goes to another screen. */
export default function LLinkButton(props: Props) {
  return <Button {...props} component={Link} />
}
