import { z } from 'zod'

const whole = (label: string, min: number, max: number) =>
  z.coerce.number({ error: `Informe um número para ${label}` }).int('Use um número inteiro').min(min, `Mínimo ${min}`).max(max, `Máximo ${max}`)

/** The limits are the server's: period 1–365 days, books per reader 1–20, renewals 0–10. */
export const settingsSchema = z.object({
  periodDays: whole('o prazo', 1, 365),
  maxActive: whole('o limite de livros', 1, 20),
  maxRenewals: whole('as renovações', 0, 10),
})
export type SettingsForm = z.input<typeof settingsSchema>
