import { API_URL } from './config.js'
import { buildQuery } from './utils/query.js'
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './storage/tokens.js'

const TIMEOUT_MS = 10000
const UNAVAILABLE =
  `Сервер ${API_URL} недоступен. Проверьте, что Django запущен командой ` +
  '"python manage.py runserver 0.0.0.0:8000" и телефон в той же сети Wi-Fi.'

let onUnauthorized = () => {}

/** Провайдер авторизации регистрирует функцию, которую вызовет api.js, если вход истек. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }

  // тайм-аут: без него при выключенном сервере экран «грузится» бесконечно
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    if (response.status === 502 || response.status === 504) {
      throw new Error(UNAVAILABLE)
    }
    return response
  } catch (error) {
    if (error.message === UNAVAILABLE) {
      throw error
    }
    throw new Error(UNAVAILABLE)
  } finally {
    clearTimeout(timer)
  }
}

async function performRefresh() {
  const refresh = getRefreshToken()
  if (!refresh) {
    return false
  }
  const response = await send('/api/auth/token/refresh/', {
    method: 'POST',
    body: { refresh },
    auth: false,
  })
  if (response.status === 401 || response.status === 400) {
    return false
  }
  if (!response.ok) {
    throw new Error(UNAVAILABLE)
  }
  await saveTokens(await response.json())
  return true
}

// Один общий Promise обновления токена: параллельные запросы с 401 ждут его, а не шлют свои refresh.
let refreshPromise = null

function refreshAccessToken() {
  if (refreshPromise === null) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

function fieldMessages(data) {
  const fields = {}
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    return fields
  }
  for (const [field, messages] of Object.entries(data)) {
    if (field !== 'detail') {
      fields[field] = [].concat(messages).join(' ')
    }
  }
  return fields
}

async function toError(response) {
  let data = null
  try {
    data = await response.json()
  } catch {
    // тело ответа не JSON
  }
  const fields = fieldMessages(data)
  const message =
    data && typeof data.detail === 'string'
      ? data.detail
      : Object.entries(fields)
          .map(([field, text]) => `${field}: ${text}`)
          .join('; ')
  const error = new Error(message || `Сервер ответил ошибкой ${response.status}`)
  error.status = response.status
  error.fields = fields
  return error
}

async function request(path, options = {}) {
  let response = await send(path, options)

  if (response.status === 401 && options.auth !== false && getRefreshToken()) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      response = await send(path, options)
    } else {
      await clearTokens()
      onUnauthorized()
    }
  }

  if (!response.ok) {
    throw await toError(response)
  }
  if (response.status === 204) {
    return null
  }
  return response.json()
}

const withQuery = (path, query) => (query ? `${path}?${query}` : path)

// ---- каталог ----
export const fetchServices = () => request('/api/catalog/services/', { auth: false })
export const fetchExercises = (params) =>
  request(withQuery('/api/catalog/exercises/', buildQuery(params)), { auth: false })
export const fetchExercise = (id) => request(`/api/catalog/exercises/${id}/`, { auth: false })

// ---- расписание ----
export const fetchSessions = (params) =>
  request(withQuery('/api/schedule/sessions/', buildQuery(params)), { auth: false })
export const fetchSessionMonths = (params) =>
  request(withQuery('/api/schedule/sessions/months/', buildQuery(params)), { auth: false })

// ---- вход ----
export const login = (username, password) =>
  request('/api/auth/token/', { method: 'POST', body: { username, password }, auth: false })
export const register = (data) =>
  request('/api/auth/register/', { method: 'POST', body: data, auth: false })
export const fetchMe = () => request('/api/auth/me/')
export const updateMe = (data) => request('/api/auth/me/', { method: 'PATCH', body: data })

// ---- записи ----
export const createBooking = (sessionIds) =>
  request('/api/bookings/', { method: 'POST', body: { session_ids: sessionIds } })
export const fetchBookings = () => request('/api/bookings/')
export const fetchBooking = (id) => request(`/api/bookings/${id}/`)
export const cancelBooking = (id) => request(`/api/bookings/${id}/cancel/`, { method: 'POST' })
