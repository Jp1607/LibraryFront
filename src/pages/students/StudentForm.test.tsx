import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reader, readerDetail } from '../../test/fixtures'
import { renderAt } from '../../test/render'
import { server } from '../../test/setup'
import StudentForm from './StudentForm'
import StudentListPage from './StudentListPage'

const input = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!

describe('reader form', () => {
  let sent: unknown
  beforeEach(() => {
    sent = undefined
    server.use(http.get('/api/students/class-groups', () => HttpResponse.json(['5A', '6B'])))
  })

  it('shows Nome, Endereço, Telefone and Turma, and only the name is required', async () => {
    server.use(http.post('/api/students', async ({ request }) => {
      sent = await request.json()
      return HttpResponse.json(readerDetail(reader(7, 'Ana Lima', { classGroup: null })))
    }))
    const user = userEvent.setup()
    renderAt(<StudentForm />, { path: '/leitores/novo' })
    const shown = ['fullName', 'address', 'contact', 'classGroup'].map(input)
    expect(shown.map(field => field.labels?.[0].textContent?.replace(/\s*\*$/, ''))).toEqual(['Nome', 'Endereço', 'Telefone', 'Turma'])
    expect(shown.map(field => field.required)).toEqual([true, false, false, false])

    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Informe o nome')).toBeInTheDocument()
    expect(sent).toBeUndefined()

    await user.type(input('fullName'), 'Ana Lima')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/leitores/7'))
    expect(sent).toEqual({ fullName: 'Ana Lima', address: null, contact: null, classGroup: null, registrationNumber: null, guardians: [] })
  })

  it('sends address, phone and class, and puts what the server refuses under the field', async () => {
    server.use(http.post('/api/students', async ({ request }) => {
      sent = await request.json()
      return HttpResponse.json({ status: 400, code: 'VALIDATION', detail: 'Confira os campos.', errors: [{ field: 'contact', message: 'Este telefone parece incompleto' }] }, { status: 400 })
    }))
    const user = userEvent.setup()
    renderAt(<StudentForm />, { path: '/leitores/novo' })
    await user.type(input('fullName'), 'Bruno Costa')
    await user.type(input('address'), 'Rua A, 10')
    await user.type(input('contact'), '(11) 3333-4444')
    await user.type(input('classGroup'), '6B')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Este telefone parece incompleto')).toBeInTheDocument()
    expect(sent).toMatchObject({ fullName: 'Bruno Costa', address: 'Rua A, 10', contact: '(11) 3333-4444', classGroup: '6B' })
    expect(screen.queryByTestId('location')).toBeNull()
  })

  it('checks the phone before sending', async () => {
    const user = userEvent.setup()
    renderAt(<StudentForm />, { path: '/leitores/novo' })
    await user.type(input('fullName'), 'Ana')
    await user.type(input('contact'), '123')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(await screen.findByText('Use de 8 a 15 números, com DDD')).toBeInTheDocument()
  })
})

describe('reader list', () => {
  it('asks before deleting and shows why the server refused', async () => {
    let deleted = 0
    server.use(
      http.get('/api/students/class-groups', () => HttpResponse.json(['5A'])),
      http.get('/api/students', () => HttpResponse.json({ rows: [reader(3, 'Carla Dias')], page: 0, size: 20, totalElements: 1, totalPages: 1 })),
      http.delete('/api/students/3', () => {
        deleted++
        return HttpResponse.json({ status: 409, code: 'STUDENT_HAS_LOANS', detail: 'Carla Dias ainda está com 1 livro emprestado. Registre a devolução antes de excluir.' }, { status: 409 })
      }),
    )
    const user = userEvent.setup()
    renderAt(<StudentListPage />, { path: '/leitores' })
    await user.click(await screen.findByRole('button', { name: 'Excluir Carla Dias' }))
    await user.click(await screen.findByRole('button', { name: 'Cancelar' }))
    expect(deleted).toBe(0)

    await user.click(await screen.findByRole('button', { name: 'Excluir Carla Dias' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Excluir' }))
    expect(await screen.findByText(/Registre a devolução antes de excluir/)).toBeInTheDocument()
    expect(deleted).toBe(1)
  })
  it('says what is kept and what is erased before deleting a reader', async () => {
    server.use(
      http.get('/api/students/class-groups', () => HttpResponse.json(['5A'])),
      http.get('/api/students', () => HttpResponse.json({ rows: [reader(4, 'Carla Dias')], page: 0, size: 20, totalElements: 1, totalPages: 1 })),
    )
    const user = userEvent.setup()
    renderAt(<StudentListPage />, { path: '/leitores' })
    await user.click(await screen.findByRole('button', { name: 'Excluir Carla Dias' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Ficam guardados só o nome, a turma e os livros que esta pessoa leu, para os relatórios.')
    expect(dialog).toHaveTextContent('Endereço, telefone, matrícula e responsáveis são apagados, e isso não pode ser desfeito.')
  })

  it('shows what the update from the old system asks to check, and saves the other fields', async () => {
    const note = 'O telefone 123 veio do sistema antigo e parece incompleto: confira e corrija.'
    let sent: unknown
    server.use(http.get('/api/students/class-groups', () => HttpResponse.json(['7', '8A'])))
    server.use(http.put('/api/students/9', async ({ request }) => {
      sent = await request.json()
      return HttpResponse.json(readerDetail(reader(9, 'Davi Lima')))
    }))
    const user = userEvent.setup()
    renderAt(<StudentForm detail={{ ...readerDetail(reader(9, 'Davi Lima', { classGroup: '7' })), reviewNote: note }} />, { path: '/leitores/9/editar' })
    expect(screen.getByRole('alert')).toHaveTextContent('Confira este cadastro')
    expect(screen.getByRole('alert')).toHaveTextContent(note)

    await user.clear(input('classGroup'))
    await user.type(input('classGroup'), '8A')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(() => expect(sent).toMatchObject({ fullName: 'Davi Lima', classGroup: '8A', contact: null }))
  })
})
