import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import type { CurrentUser } from '../../types/api'

const schema = z.object({
  currentPassword: z.string().min(1, 'Informe a senha atual'),
  newPassword: z.string().min(8, 'Use pelo menos 8 caracteres').max(64, 'Use no máximo 64 caracteres'),
  repeated: z.string(),
}).refine(form => form.newPassword === form.repeated, { path: ['repeated'], message: 'As senhas não são iguais' })
type Form = z.infer<typeof schema>

export default function PasswordForm({ onChanged }: { onChanged: (user: CurrentUser) => void }) {
  const { control, handleSubmit, setError, reset } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', repeated: '' } })
  const change = useAction(({ currentPassword, newPassword }: Form) => api.post<CurrentUser>('/auth/password', { currentPassword, newPassword }), {
    success: 'Senha trocada.',
    onSuccess: user => {
      reset()
      onChanged(user)
    },
    onError: error => showServerErrors(error, setError, { currentPassword: 'currentPassword', newPassword: 'newPassword' }),
  })
  return (
    <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit(form => change.mutate(form))}>
      <LTextField control={control} name="currentPassword" label="Senha atual" type="password" autoComplete="current-password" autoFocus />
      <LTextField control={control} name="newPassword" label="Nova senha" type="password" autoComplete="new-password" helperText="De 8 a 64 caracteres" />
      <LTextField control={control} name="repeated" label="Repita a nova senha" type="password" autoComplete="new-password" />
      <Button type="submit" variant="contained" loading={change.isPending} sx={{ alignSelf: 'flex-start' }}>Trocar senha</Button>
    </Stack>
  )
}
