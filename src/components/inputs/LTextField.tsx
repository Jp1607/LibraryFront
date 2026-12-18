import TextField, { type TextFieldProps } from '@mui/material/TextField'
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form'

type Props<T extends FieldValues> = Omit<TextFieldProps, 'name'> & {
  control: Control<T>
  name: FieldPath<T>
}

/** A text field of a form, with its own error message. */
export default function LTextField<T extends FieldValues>({ control, name, helperText, ...rest }: Props<T>) {
  return (
    <Controller control={control} name={name} render={({ field: { ref, ...field }, fieldState }) => (
      <TextField {...rest} {...field} value={field.value ?? ''} inputRef={ref} error={!!fieldState.error} helperText={fieldState.error?.message ?? helperText} />
    )} />
  )
}
