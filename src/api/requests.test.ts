import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../test/setup'
import { api, ApiError, SESSION_LOST } from './requests'

describe('api', () => {
  it('sends the CSRF token and, when it changed in another tab, takes the new one and tries once more', async () => {
    const tokens: (string | null)[] = []
    server.use(
      http.post('/api/loans', ({ request }) => {
        tokens.push(request.headers.get('X-XSRF-TOKEN'))
        return tokens.length === 1
          ? HttpResponse.json({ status: 403, code: 'CSRF_INVALID', detail: 'Sessão expirada.' }, { status: 403 })
          : HttpResponse.json({ id: 1 })
      }),
      http.get('/api/auth/csrf', () => {
        document.cookie = 'XSRF-TOKEN=token-2; path=/'
        return new HttpResponse(null, { status: 204 })
      }),
    )
    await expect(api.post('/loans', { patrimonialNumber: '1001', studentId: 1 })).resolves.toEqual({ id: 1 })
    expect(tokens).toEqual(['token-1', 'token-2'])
  })

  it('turns a refusal into a message and field errors', async () => {
    server.use(http.post('/api/students', () => HttpResponse.json(
      { status: 400, code: 'VALIDATION', detail: 'Confira os campos.', errors: [{ field: 'contact', message: 'Telefone inválido' }] }, { status: 400 })))
    const error = await api.post('/students', {}).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, code: 'VALIDATION', message: 'Confira os campos.', fields: [{ field: 'contact', message: 'Telefone inválido' }] })
  })

  it('tells the app when the session was ended elsewhere', async () => {
    server.use(http.get('/api/dashboard', () => HttpResponse.json({ status: 401, code: 'SESSION_REVOKED', detail: 'Entre de novo.' }, { status: 401 })))
    const codes: string[] = []
    const listen = (event: Event) => codes.push((event as CustomEvent<ApiError>).detail.code)
    window.addEventListener(SESSION_LOST, listen)
    await api.get('/dashboard').catch(() => undefined)
    window.removeEventListener(SESSION_LOST, listen)
    expect(codes).toEqual(['SESSION_REVOKED'])
  })

  it('explains a stopped server in words', async () => {
    server.use(http.get('/api/dashboard', () => HttpResponse.error()))
    await expect(api.get('/dashboard')).rejects.toMatchObject({ code: 'NETWORK', message: expect.stringContaining('servidor') })
  })

  it('leaves empty filters out of the address', () => {
    expect(api.href('/reports/overdue.csv', { classGroup: '5º A', from: '', to: null })).toBe('/api/reports/overdue.csv?classGroup=5%C2%BA+A')
  })
})
