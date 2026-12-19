import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { book } from '../../test/fixtures'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import type { Copy } from '../../types/api'
import LendPanel from './LendPanel'

const copy = (id: number, code: string, status: Copy['status'], extra: Partial<Copy> = {}): Copy =>
  ({ id, patrimonialNumber: code, shelf: 'A1', status, notes: null, reviewNote: null, bookId: 1, bookTitle: 'Dom Casmurro', loan: null, ...extra })

describe('lending by title', () => {
  it('lists every copy of the matching title and picks the available one with the keyboard', async () => {
    const lent = copy(11, '101', 'ON_LOAN', { loan: { studentId: 4, studentName: 'Ana Lima', dueDate: '2026-12-28' } as Copy['loan'] })
    const free = copy(12, '102', 'AVAILABLE')
    let looked: string | null = null
    server.use(
      http.get('/api/copies/lookup', ({ request }) => {
        looked = new URL(request.url).searchParams.get('number')
        if (looked === '102') return HttpResponse.json({ copy: free, book: book(1, 'Dom Casmurro', ['101', '102']), nextReservation: null })
        return HttpResponse.json({ code: 'COPY_NOT_FOUND', detail: 'Código não encontrado' }, { status: 404 })
      }),
      http.get('/api/copies/search', () => HttpResponse.json([{ book: book(1, 'Dom Casmurro', ['101', '102']), copies: [lent, free] }])),
    )
    const user = userEvent.setup()
    renderAt(<LendPanel initialCode="" initialReader={null} onReturn={() => undefined} />, { path: '/emprestar' })

    await user.type(screen.getByLabelText('Código, título ou autor'), 'dom casm{Enter}')
    expect(await screen.findByText('Emprestado a Ana Lima até 28/12/2026')).toBeInTheDocument()
    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(2)
    expect(options[0]).toHaveAttribute('aria-disabled', 'true')
    expect(options[1]).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{Enter}')
    await waitFor(() => expect(looked).toBe('102'))
    expect(await screen.findByText(/Código 102/)).toBeInTheDocument()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
