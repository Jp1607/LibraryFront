/** The only place that talks to the server: session cookie, CSRF header, JSON and readable errors. */

const CSRF_COOKIE = 'XSRF-TOKEN'
const NETWORK_MESSAGE = 'Não foi possível falar com o servidor. Verifique se o sistema está ligado e tente de novo.'

export const SESSION_LOST = 'library:session-lost'

export interface FieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: FieldError[]

  constructor(status: number, code: string, message: string, fields: FieldError[] = []) {
    super(message)
    this.status = status
    this.code = code
    this.fields = fields
  }
}

type Query = Record<string, string | number | boolean | null | undefined>

function url(path: string, query?: Query) {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') params.set(name, String(value))
  }
  const search = params.toString()
  return `/api${path}${search && `?${search}`}`
}

function csrfToken() {
  const found = document.cookie.split('; ').find(cookie => cookie.startsWith(`${CSRF_COOKIE}=`))
  return found && decodeURIComponent(found.slice(CSRF_COOKIE.length + 1))
}

async function send(input: string, init?: RequestInit) {
  try {
    return await fetch(input, { credentials: 'same-origin', ...init })
  } catch {
    throw new ApiError(0, 'NETWORK', NETWORK_MESSAGE)
  }
}

async function toError(response: Response) {
  const problem = await response.json().catch(() => null)
  // Behind the development proxy a stopped backend answers 500 without a body.
  const message = problem?.detail ?? (response.status >= 500 ? NETWORK_MESSAGE : 'Não foi possível concluir a operação.')
  return new ApiError(response.status, problem?.code ?? 'UNKNOWN', message, problem?.errors ?? [])
}

async function request<T>(method: string, path: string, options: { query?: Query; body?: unknown } = {}, retried = false): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  let body: BodyInit | undefined
  if (method !== 'GET') {
    if (!csrfToken()) await send('/api/auth/csrf')
    headers['X-XSRF-TOKEN'] = csrfToken() ?? ''
    if (options.body instanceof FormData) {
      body = options.body
    } else if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(options.body)
    }
  }
  const response = await send(url(path, options.query), { method, headers, body })
  if (response.ok) {
    return (response.status === 204 ? undefined : await response.json()) as T
  }
  const error = await toError(response)
  if (error.code === 'CSRF_INVALID' && !retried) { // the token changed in another tab
    await send('/api/auth/csrf')
    return request<T>(method, path, options, true)
  }
  if (error.code === 'SESSION_REVOKED' || error.code === 'PASSWORD_CHANGE_REQUIRED' || error.code === 'UNAUTHENTICATED') {
    window.dispatchEvent(new CustomEvent(SESSION_LOST, { detail: error }))
  }
  throw error
}

export const api = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body?: unknown, query?: Query) => request<T>('POST', path, { body, query }),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, { body }),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, { body }),
  delete: (path: string) => request<void>('DELETE', path),
  /** For plain links: the browser sends the session cookie by itself. */
  href: url,
}
