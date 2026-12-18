import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { book, bookDetail } from '../../test/fixtures'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import BookFormPage from './BookFormPage'

const input = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!

describe('book form', () => {
  const requests: { path: string; body: unknown }[] = []
  beforeEach(() => {
    requests.length = 0
    const record = async (request: Request) => {
      requests.push({ path: new URL(request.url).pathname, body: await request.json() })
    }
    server.use(
      http.get('/api/copies/next-number', () => HttpResponse.json({ patrimonialNumber: '1070' })),
      http.get('/api/authors', () => HttpResponse.json([])),
      http.get('/api/categories', () => HttpResponse.json([{ id: 1, name: 'Aventura' }])),
      http.post('/api/books', async ({ request }) => {
        await record(request)
        return HttpResponse.json(bookDetail(book(9, 'O Menino Maluquinho', ['1070'])))
      }),
      http.post('/api/books/3/copies', async ({ request }) => {
        await record(request)
        return HttpResponse.json({ id: 50 })
      }),
      http.get('/api/books/3', () => HttpResponse.json(bookDetail(book(3, 'Dom Casmurro', ['1001', '2001'])))),
    )
  })

  it('registers title and first copy in one step, with the suggested code', async () => {
    server.use(http.get('/api/books/same-title', () => HttpResponse.json([])))
    const user = userEvent.setup()
    renderAt(<BookFormPage />, { path: '/acervo/novo' })
    await user.type(input('title'), 'O Menino Maluquinho')
    await user.type(screen.getByRole('combobox', { name: 'Autor' }), 'Ziraldo{Enter}')
    await user.click(await screen.findByRole('button', { name: 'Usar 1070' }))
    await user.type(screen.getByRole('combobox', { name: 'Gênero' }), 'Infantil{Enter}')
    await user.type(input('shelf'), 'Estante B')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/acervo/9'))
    expect(requests).toEqual([{
      path: '/api/books',
      body: {
        title: 'O Menino Maluquinho', subtitle: null, authors: ['Ziraldo'], categories: ['Infantil'], isbn: null, publisher: null, publicationYear: null,
        copies: [{ patrimonialNumber: '1070', shelf: 'Estante B' }],
      },
    }])
  })

  it('offers to add one more copy when the title is already there', async () => {
    server.use(http.get('/api/books/same-title', () => HttpResponse.json([book(3, 'Dom Casmurro', ['1001'])])))
    const user = userEvent.setup()
    renderAt(<BookFormPage />, { path: '/acervo/novo' })
    await user.type(input('title'), 'dom casmurro')
    await user.type(input('code'), '2001')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    const dialog = await screen.findByRole('dialog', { name: 'Este livro já está no acervo' })
    expect(within(dialog).getByText(/Código 1001/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'É mais um exemplar deste' }))
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/acervo/3'))
    expect(requests).toEqual([{ path: '/api/books/3/copies', body: { patrimonialNumber: '2001', shelf: null } }])
  })

  it('refuses a code the labels cannot carry before calling the server', async () => {
    const user = userEvent.setup()
    renderAt(<BookFormPage />, { path: '/acervo/novo' })
    await user.type(input('title'), 'Livro')
    await user.type(input('code'), 'código 1')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText(/sem espaços/)).toBeInTheDocument()
    expect(requests).toEqual([])
  })
})
