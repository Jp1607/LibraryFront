import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import SettingsPage from './SettingsPage'

describe('Configurações', () => {
  it('shows the stored rules and saves the new ones', async () => {
    const saved: unknown[] = []
    server.use(
      http.get('/api/settings/loans', () => HttpResponse.json({ periodDays: 14, maxActive: 1, maxRenewals: 2 })),
      http.put('/api/settings/loans', async ({ request }) => {
        const body = await request.json()
        saved.push(body)
        return HttpResponse.json(body)
      }),
    )
    const user = userEvent.setup()
    renderAt(<SettingsPage />, { path: '/configuracoes' })
    const period = await screen.findByLabelText('Prazo de devolução (dias)')
    await waitFor(() => expect(period).toHaveValue(14))
    expect(screen.getByLabelText('Livros por leitor ao mesmo tempo')).toHaveValue(1)

    await user.clear(period)
    await user.type(period, '21')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(saved).toEqual([{ periodDays: 21, maxActive: 1, maxRenewals: 2 }]))
  })

  it('refuses values outside the limits before sending', async () => {
    const saved: unknown[] = []
    server.use(
      http.get('/api/settings/loans', () => HttpResponse.json({ periodDays: 14, maxActive: 1, maxRenewals: 2 })),
      http.put('/api/settings/loans', async ({ request }) => {
        saved.push(await request.json())
        return HttpResponse.json({})
      }),
    )
    const user = userEvent.setup()
    renderAt(<SettingsPage />, { path: '/configuracoes' })
    const books = await screen.findByLabelText('Livros por leitor ao mesmo tempo')
    await waitFor(() => expect(books).toHaveValue(1))
    await user.clear(books)
    await user.type(books, '25')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Máximo 20')).toBeInTheDocument()
    expect(saved).toEqual([])
  })
})
