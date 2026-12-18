import type { CopyStatus } from '../../types/api'

export type Tone = 'good' | 'neutral' | 'warning' | 'bad'

export const COPY_STATUS: Record<CopyStatus, { label: string; tone: Tone }> = {
  AVAILABLE: { label: 'Disponível', tone: 'good' },
  ON_LOAN: { label: 'Emprestado', tone: 'neutral' },
  DAMAGED: { label: 'Danificado', tone: 'warning' },
  LOST: { label: 'Perdido', tone: 'bad' },
  WITHDRAWN: { label: 'Baixado do acervo', tone: 'neutral' },
}
