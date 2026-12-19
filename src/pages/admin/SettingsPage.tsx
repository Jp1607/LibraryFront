import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LPage from '../../components/layoutComponents/LPage'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import LErrorState from '../../components/states/LErrorState'
import type { LoanSettings } from '../../types/api'
import { settingsSchema, type SettingsForm } from './settingsSchema'

/** Loan rules, for the administrator. New loans use them at once; loans already made keep their due date. */
export default function SettingsPage() {
  const settings = useQuery({ queryKey: ['settings', 'loans'], queryFn: () => api.get<LoanSettings>('/settings/loans') })
  const { control, handleSubmit, reset, setError, formState: { isDirty } } = useForm<SettingsForm, unknown, LoanSettings>({
    resolver: zodResolver(settingsSchema), defaultValues: { periodDays: 14, maxActive: 1, maxRenewals: 2 },
  })
  useEffect(() => {
    if (settings.data) reset(settings.data)
  }, [settings.data, reset])
  const save = useAction((form: LoanSettings) => api.put<LoanSettings>('/settings/loans', form), {
    success: 'Regras de empréstimo salvas. Valem para os próximos empréstimos.',
    onError: error => showServerErrors(error, setError, { periodDays: 'periodDays', maxActive: 'maxActive', maxRenewals: 'maxRenewals' }),
  })
  return (
    <LPage title="Configurações" subtitle="Regras de empréstimo da biblioteca." narrow>
      {settings.isError ? <LErrorState error={settings.error} onRetry={() => void settings.refetch()} /> : (
        <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 } }}>
          <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(form => save.mutate(form))}>
            <LTextField control={control} name="periodDays" type="number" label="Prazo de devolução (dias)" helperText="De 1 a 365. O bibliotecário pode mudar a data de um empréstimo na hora de emprestar." />
            <LTextField control={control} name="maxActive" type="number" label="Livros por leitor ao mesmo tempo" helperText="De 1 a 20." />
            <LTextField control={control} name="maxRenewals" type="number" label="Renovações por empréstimo" helperText="De 0 a 10. Zero desliga a renovação." />
            <Stack direction="row"><Button type="submit" variant="contained" disabled={!isDirty} loading={save.isPending}>Salvar</Button></Stack>
          </Stack>
        </Paper>
      )}
    </LPage>
  )
}
