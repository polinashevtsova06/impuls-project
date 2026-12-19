import { describe, expect, it, vi } from 'vitest'
import * as api from './api.js'
import { mockApi } from './test/helpers.jsx'
import { getAccessToken, getRefreshToken, saveTokens } from './utils/tokenStorage.js'

describe('api.js', () => {
  it('при нескольких 401 одновременно обновляет токен ровно один раз', async () => {
    saveTokens({ access: 'old', refresh: 'refresh-1' })
    let refreshCalls = 0
    mockApi([
      [
        /POST .*token\/refresh/,
        () => {
          refreshCalls += 1
          return { body: { access: 'new' } }
        },
      ],
      [/GET .*bookings/, (url, init) => (init.headers.Authorization === 'Bearer new' ? { body: [] } : { status: 401, body: { detail: 'истек' } })],
    ])

    const results = await Promise.all([api.fetchBookings(), api.fetchBookings(), api.fetchBookings()])

    expect(results).toEqual([[], [], []])
    expect(refreshCalls).toBe(1)
    expect(getAccessToken()).toBe('new')
    expect(getRefreshToken()).toBe('refresh-1')
  })

  it('если refresh недействителен, очищает токены и сообщает приложению', async () => {
    saveTokens({ access: 'old', refresh: 'dead' })
    const handler = vi.fn()
    api.setUnauthorizedHandler(handler)
    mockApi([
      [/POST .*token\/refresh/, { status: 401, body: { detail: 'нет' } }],
      [/GET .*bookings/, { status: 401, body: { detail: 'нет' } }],
    ])

    await expect(api.fetchBookings()).rejects.toMatchObject({ status: 401 })

    expect(handler).toHaveBeenCalledTimes(1)
    expect(getAccessToken()).toBeNull()
    expect(getRefreshToken()).toBeNull()
  })

  it('разбирает ошибки полей из ответа сервера', async () => {
    mockApi([[/POST .*register/, { status: 400, body: { username: ['Занято.'], password: ['Слабый.', 'Короткий.'] } }]])
    await expect(api.register({})).rejects.toMatchObject({
      status: 400,
      fields: { username: 'Занято.', password: 'Слабый. Короткий.' },
    })
  })

  it('сообщает, что сервер недоступен, при сетевой ошибке', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('Failed to fetch')))
    await expect(api.fetchServices()).rejects.toThrow('Сервер недоступен')
  })
})
