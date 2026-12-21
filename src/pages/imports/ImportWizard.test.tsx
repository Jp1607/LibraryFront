import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import type { ImportColumns } from '../../types/api'
import ImportWizard from './ImportWizard'
import { choose, fromSuggestions, isTaken, missingRequired, toMapping } from './linking'

const fields = [
  { id: 'nome', label: 'Título', required: true, multi: false },
  { id: 'autor', label: 'Autor', required: false, multi: true },
  { id: 'codigo', label: 'Código', required: false, multi: false },
]
const columns: ImportColumns = {
  sheets: [], sheet: null, lineCount: 2, fields,
  columns: [
    { index: 0, header: 'Obra', samples: ['Dom Casmurro', 'Iracema'] },
    { index: 1, header: 'Escritor', samples: ['Machado'] },
    { index: 2, header: 'Escritora 2', samples: [] },
  ],
  suggestions: { nome: [0] },
}

describe('linking helpers', () => {
  it('pre-fills from the suggestions, blocks a field taken twice but allows several authors', () => {
    let links = fromSuggestions({ nome: [0], codigo: [3] })
    expect(links).toEqual({ 0: 'nome', 3: 'codigo' })
    expect(isTaken(links, fields, 1, 'nome')).toBe(true)
    expect(choose(links, fields, 1, 'nome')).toBe(links)
    links = choose(links, fields, 1, 'autor')
    links = choose(links, fields, 2, 'autor')
    expect(toMapping(links)).toEqual({ nome: [0], codigo: [3], autor: [1, 2] })
    expect(missingRequired({}, fields).map(f => f.id)).toEqual(['nome'])
  })
})

describe('import wizard', () => {
  it('links the columns, needs the required field, and reaches the check step', async () => {
    server.use(
      http.post('/api/imports/books/columns', () => HttpResponse.json({ ...columns, suggestions: {} })),
      http.post('/api/imports/books/preview', () => // jsdom's FormData can't be read back here; toMapping is tested above
        HttpResponse.json({ columns: ['nome'], ignoredColumns: [], total: 2, toCreate: 2, toUpdate: 0, toSkip: 0, withErrors: 0, committed: false, rows: [] })),
    )
    const user = userEvent.setup({ applyAccept: false })
    renderAt(<ImportWizard kind="books" onClose={() => undefined} />, { path: '/acervo' })
    await user.upload(screen.getByTestId('import-file'), new File(['Obra;Escritor\r\nA;B'], 'livros.csv', { type: 'text/csv' }))

    const next = await screen.findByRole('button', { name: 'Avançar' })
    expect(next).toBeDisabled()
    expect(screen.getByText(/Falta ligar o campo Título/)).toBeInTheDocument()

    const title = screen.getByRole('combobox', { name: 'Campo para a coluna Obra' })
    await user.selectOptions(title, 'nome')
    expect(next).toBeEnabled()
    // a field can't be used twice: the option is disabled in the other columns
    const other = screen.getByRole('combobox', { name: 'Campo para a coluna Escritor' })
    expect(Array.from((other as HTMLSelectElement).options).find(o => o.value === 'nome')).toBeDisabled()
    // authors accept several columns
    await user.selectOptions(other, 'autor')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Campo para a coluna Escritora 2' }), 'autor')

    await user.click(next)
    expect(await screen.findByText('2 livros novos')).toBeInTheDocument()
    expect(screen.getByText('Tudo certo para importar.')).toBeInTheDocument()
  })

  it('pre-fills the suggested links and explains a refused file', async () => {
    server.use(http.post('/api/imports/books/columns', () => HttpResponse.json({ detail: 'Este formato não é aceito. Abra o arquivo no Excel e salve como .xlsx ou .csv.', code: 'UNSUPPORTED_FORMAT' }, { status: 400 })))
    const user = userEvent.setup({ applyAccept: false })
    renderAt(<ImportWizard kind="books" onClose={() => undefined} />, { path: '/acervo' })
    await user.upload(screen.getByTestId('import-file'), new File(['x'], 'livros.xls'))
    expect(await screen.findByRole('alert')).toHaveTextContent('salve como .xlsx ou .csv')

    server.use(http.post('/api/imports/books/columns', () => HttpResponse.json(columns)))
    await user.upload(screen.getByTestId('import-file'), new File(['x'], 'livros.csv'))
    expect(await screen.findByRole('button', { name: 'Avançar' })).toBeEnabled()
    expect(screen.getByRole('combobox', { name: 'Campo para a coluna Obra' })).toHaveValue('nome')
  })
})
