import * as api from '../api.js'

// в тестах токены хранятся в памяти, без SecureStore
jest.mock('../storage/tokens.js', () => {
  let access = null
  let refresh = null
  return {
    getAccessToken: () => access,
    getRefreshToken: () => refresh,
    saveTokens: async (tokens) => {
      if (tokens.access) access = tokens.access
      if (tokens.refresh) refresh = tokens.refresh
    },
    clearTokens: async () => {
      access = null
      refresh = null
    },
  }
})

const tokens = require('../storage/tokens.js')

function answer(status, body) {
  return Promise.resolve({
    status,
    ok: status >= 200 && status < 300,
    json: () => Promise.resolve(body),
  })
}

beforeEach(async () => {
  await tokens.clearTokens()
  global.fetch = jest.fn()
})

describe('api.js', () => {
  it('при нескольких 401 одновременно обновляет токен один раз', async () => {
    await tokens.saveTokens({ access: 'old', refresh: 'refresh-1' })
    let refreshCalls = 0
    global.fetch.mockImplementation((url, init) => {
      if (url.includes('/token/refresh/')) {
        refreshCalls += 1
        return answer(200, { access: 'new' })
      }
      return init.headers.Authorization === 'Bearer new' ? answer(200, []) : answer(401, { detail: 'истек' })
    })

    const results = await Promise.all([api.fetchBookings(), api.fetchBookings(), api.fetchBookings()])

    expect(results).toEqual([[], [], []])
    expect(refreshCalls).toBe(1)
    expect(tokens.getAccessToken()).toBe('new')
    expect(tokens.getRefreshToken()).toBe('refresh-1')
  })

  it('если refresh недействителен, очищает токены и сообщает приложению', async () => {
    await tokens.saveTokens({ access: 'old', refresh: 'dead' })
    const handler = jest.fn()
    api.setUnauthorizedHandler(handler)
    global.fetch.mockImplementation(() => answer(401, { detail: 'нет' }))

    await expect(api.fetchBookings()).rejects.toMatchObject({ status: 401 })

    expect(handler).toHaveBeenCalledTimes(1)
    expect(tokens.getAccessToken()).toBeNull()
    expect(tokens.getRefreshToken()).toBeNull()
  })

  it('разбирает ошибки полей из ответа DRF', async () => {
    global.fetch.mockImplementation(() => answer(400, { username: ['Занято.'], password: ['Слабый.', 'Короткий.'] }))
    await expect(api.register({})).rejects.toMatchObject({
      status: 400,
      fields: { username: 'Занято.', password: 'Слабый. Короткий.' },
    })
  })

  it('при сетевой ошибке сообщает, что сервер недоступен', async () => {
    global.fetch.mockImplementation(() => Promise.reject(new TypeError('Network request failed')))
    await expect(api.fetchServices()).rejects.toThrow('недоступен')
  })

  it('собирает адрес с параметрами и пропускает пустые', async () => {
    global.fetch.mockImplementation(() => answer(200, { results: [] }))
    await api.fetchExercises({ search: 'жим', service: '', page: 2 })
    const url = global.fetch.mock.calls[0][0]
    expect(url).toContain('/api/catalog/exercises/?search=%D0%B6%D0%B8%D0%BC&page=2')
    expect(url).not.toContain('service')
  })

  it('для публичных запросов не отправляет токен', async () => {
    await tokens.saveTokens({ access: 'a', refresh: 'r' })
    global.fetch.mockImplementation(() => answer(200, []))
    await api.fetchServices()
    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined()
  })
})
