import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import App from '../App.jsx'
import AuthProvider from '../context/AuthProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'

/** Подменяет fetch: routes это список [регулярное выражение «МЕТОД адрес», ответ или функция]. */
export function mockApi(routes) {
  const calls = []
  const fetchMock = vi.fn(async (url, init = {}) => {
    const method = init.method ?? 'GET'
    calls.push({ url, method, init })
    for (const [pattern, handler] of routes) {
      if (pattern.test(`${method} ${url}`)) {
        const result = typeof handler === 'function' ? handler(url, init) : handler
        return new Response(JSON.stringify(result.body ?? null), {
          status: result.status ?? 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
    }
    return new Response(JSON.stringify({ detail: `не подготовлен ответ: ${url}` }), { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  return { fetchMock, calls }
}

export function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
}
