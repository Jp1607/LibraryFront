import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { useClassGroups } from '../../api/queries'
import { api } from '../../api/requests'
import { useAction } from '../../api/useAction'
import LLinkButton from '../../components/buttons/LLinkButton'
import LMore from '../../components/inputs/LMore'
import LTextField from '../../components/inputs/LTextField'
import { showServerErrors } from '../../components/inputs/formErrors'
import type { StudentDetail } from '../../types/api'
import { formatPhone, orNull } from '../../utils/format'

const phone = z.string().refine(text => !text.trim() || /^\+?[\d\s().-]+$/.test(text.trim()) && text.replace(/\D/g, '').length >= 8 && text.replace(/\D/g, '').length <= 15,
  'Use de 8 a 15 números, com DDD')
const schema = z.object({
  fullName: z.string().trim().min(1, 'Informe o nome').max(512, 'Nome longo demais'),
  address: z.string().max(255, 'Endereço longo demais'),
  contact: phone,
  classGroup: z.string().max(32, 'Use até 32 letras'),
  registrationNumber: z.string().max(32, 'Use até 32 letras'),
  guardianName: z.string().max(512, 'Nome longo demais'),
  guardianRelationship: z.string().max(64, 'Use até 64 letras'),
  guardianContact: phone,
  guardianEmail: z.string().trim().refine(text => !text || /^\S+@\S+\.\S+$/.test(text), 'E-mail inválido'),
}).refine(form => form.guardianName.trim() || !(form.guardianRelationship.trim() || form.guardianContact.trim() || form.guardianEmail), { path: ['guardianName'], message: 'Informe o nome do responsável' })
type Form = z.infer<typeof schema>

const SERVER_FIELDS = {
  fullName: 'fullName', address: 'address', contact: 'contact', classGroup: 'classGroup', registrationNumber: 'registrationNumber',
  'guardians[0].fullName': 'guardianName', 'guardians[0].relationship': 'guardianRelationship', 'guardians[0].contact': 'guardianContact', 'guardians[0].email': 'guardianEmail',
} as const

function toForm(detail?: StudentDetail): Form {
  const student = detail?.student
  const guardian = detail?.guardians[0]
  return {
    fullName: student?.fullName ?? '', address: detail?.address ?? '', contact: formatPhone(student?.contact) ?? '', classGroup: student?.classGroup ?? '',
    registrationNumber: student?.registrationNumber ?? '', guardianName: guardian?.fullName ?? '', guardianRelationship: guardian?.relationship ?? '',
    guardianContact: formatPhone(guardian?.contact) ?? '', guardianEmail: guardian?.email ?? '',
  }
}

export default function StudentForm({ detail }: { detail?: StudentDetail }) {
  const navigate = useNavigate()
  const classes = useClassGroups()
  const classList = useId()
  const { control, handleSubmit, setError, reset, setFocus } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: toForm(detail) })
  const id = detail?.student.id

  const save = useAction(({ form }: { form: Form; another: boolean }) => {
    const first = orNull(form.guardianName) && {
      fullName: form.guardianName, relationship: orNull(form.guardianRelationship), contact: orNull(form.guardianContact), email: orNull(form.guardianEmail),
    }
    const body = {
      fullName: form.fullName, address: orNull(form.address), contact: orNull(form.contact), classGroup: orNull(form.classGroup), registrationNumber: orNull(form.registrationNumber),
      guardians: [...(first ? [first] : []), ...(detail?.guardians.slice(1) ?? [])],
    }
    return id ? api.put<StudentDetail>(`/students/${id}`, body) : api.post<StudentDetail>('/students', body)
  }, {
    success: saved => `Cadastro de ${saved.student.fullName} ${id ? 'atualizado' : 'criado'}.`,
    onSuccess: (saved, { form, another }) => {
      if (another) {
        reset({ ...toForm(), classGroup: form.classGroup }) // usually a whole class is registered at once
        setFocus('fullName')
      } else {
        void navigate(`/leitores/${saved.student.id}`, { replace: true })
      }
    },
    onError: error => showServerErrors(error, setError, SERVER_FIELDS),
  })
  const submit = (another: boolean) => handleSubmit(form => save.mutate({ form, another }))

  return (
    <Paper variant="outlined" component="form" noValidate onSubmit={submit(false)} sx={{ p: 3 }}>
      <Stack spacing={2.5}>
        {detail?.reviewNote && (
          <Alert severity="warning">
            <AlertTitle>Confira este cadastro</AlertTitle>
            {detail.reviewNote} O aviso some quando você salvar.
          </Alert>
        )}
        <LTextField control={control} name="fullName" label="Nome" required autoFocus autoComplete="off" />
        <LTextField control={control} name="address" label="Endereço" autoComplete="off" />
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { sm: '1fr 1fr' } }}>
          <LTextField control={control} name="contact" label="Telefone" type="tel" autoComplete="off" placeholder="(11) 90000-0000" />
          <LTextField control={control} name="classGroup" label="Turma" autoComplete="off" slotProps={{ htmlInput: { list: classList } }} />
          <datalist id={classList}>{classes.data?.map(name => <option key={name} value={name} />)}</datalist>
        </Box>
        <LMore filled={!!(detail?.student.registrationNumber || detail?.guardians.length)}>
          <LTextField control={control} name="registrationNumber" label="Matrícula" autoComplete="off" sx={{ maxWidth: { sm: 260 } }} />
          <Typography variant="h3">Responsável</Typography>
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { sm: '2fr 1fr' } }}>
            <LTextField control={control} name="guardianName" label="Nome do responsável" autoComplete="off" />
            <LTextField control={control} name="guardianRelationship" label="Parentesco" placeholder="mãe, pai, avó" autoComplete="off" />
          </Box>
          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { sm: '1fr 1fr' } }}>
            <LTextField control={control} name="guardianContact" label="Telefone do responsável" type="tel" autoComplete="off" />
            <LTextField control={control} name="guardianEmail" label="E-mail do responsável" type="email" autoComplete="off" />
          </Box>
        </LMore>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
          <Button type="submit" variant="contained" loading={save.isPending}>Salvar</Button>
          {!id && <Button variant="outlined" disabled={save.isPending} onClick={submit(true)}>Salvar e cadastrar outro</Button>}
          <LLinkButton to={id ? `/leitores/${id}` : '/leitores'} color="inherit">Cancelar</LLinkButton>
        </Stack>
      </Stack>
    </Paper>
  )
}
