import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'

/** The fake server of the component tests; each test adds the answers it needs with server.use(...). */
export const server = setupServer()

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' })
  // Node's fetch needs absolute addresses; the app, like a browser, calls "/api/...".
  const intercepted = globalThis.fetch
  globalThis.fetch = (input, init) => intercepted(typeof input === 'string' ? new URL(input, window.location.href) : input, init)
})
beforeEach(() => {
  document.cookie = 'XSRF-TOKEN=token-1; path=/'
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
