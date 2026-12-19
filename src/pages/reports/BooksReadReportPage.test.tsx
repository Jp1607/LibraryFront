import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import BooksReadReportPage from './BooksReadReportPage'

describe('Melhores leitores', () => {
  it('shows positions with ties, distinct titles and returned loans, and asks for this year and the top 10', async () => {
    let asked: URLSearchParams | undefined
    server.use(
      http.get('/api/students/class-groups', () => HttpResponse.json(['5A'])),
      http.get('/api/reports/readers', ({ request }) => {
        asked = new URL(request.url).searchParams
        return HttpResponse.json([
          { position: 1, studentId: 1, fullName: 'Ana Lima', classGroup: '5A', booksRead: 5, loansReturned: 7 },
          { position: 2, studentId: 2, fullName: 'Bia Souza', classGroup: '5A', booksRead: 3, loansReturned: 3 },
          { position: 2, studentId: 3, fullName: 'Caio Reis', classGroup: null, booksRead: 3, loansReturned: 4 },
          { position: 4, studentId: 4, fullName: 'Davi Cruz', classGroup: null, booksRead: 1, loansReturned: 1 },
        ])
      }),
    )
    renderAt(<BooksReadReportPage />, { path: '/relatorios/livros-lidos' })
    const rows = await screen.findAllByRole('row')
    expect(within(rows[1]).getByText('1º')).toBeInTheDocument()
    expect(within(rows[2]).getByText('2º')).toBeInTheDocument()
    expect(within(rows[3]).getByText('2º')).toBeInTheDocument()
    expect(within(rows[4]).getByText('4º')).toBeInTheDocument()
    expect(screen.getByText('Empréstimos devolvidos')).toBeInTheDocument()
    expect(asked?.get('from')).toBe(`${new Date().getFullYear()}-01-01`)
    expect(asked?.get('top')).toBe('10')
  })
})
