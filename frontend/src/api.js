import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './utils/tokenStorage.js'

const API_URL = import.meta.env.VITE_API_URL ?? ''
const UNAVAILABLE = 'Сервер недоступен. Проверьте, что запущен Django: python manage.py runserver'

let onUnauthorized = () => {}

/** Провайдер авторизации регистрирует здесь функцию, которую вызовет api.js, если refresh истек. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error(UNAVAILABLE)
  }
  if (response.status === 502 || response.status === 504) {
    throw new Error(UNAVAILABLE)
  }
  return response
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
  saveTokens(await response.json())
  return true
}

// Promise текущего обновления токена: все запросы, получившие 401 одновременно,
// ждут один и тот же Promise, поэтому на сервер уходит ровно один запрос refresh.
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

function errorMessage(data, fields) {
  if (data !== null && typeof data === 'object' && typeof data.detail === 'string') {
    return data.detail
  }
  return Object.entries(fields)
    .map(([field, message]) => `${field}: ${message}`)
    .join('; ')
}

async function toError(response) {
  let data = null
  try {
    data = await response.json()
  } catch {
    // тело ответа не JSON: оставляем общее сообщение
  }
  const fields = fieldMessages(data)
  const error = new Error(
    errorMessage(data, fields) || `Сервер ответил ошибкой ${response.status}`,
  )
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
      clearTokens()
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

function withQuery(path, query) {
  return query ? `${path}?${query}` : path
}

// ---- каталог ----
export const fetchServices = () => request('/api/catalog/services/', { auth: false })
export const fetchExercises = (query) =>
  request(withQuery('/api/catalog/exercises/', query), { auth: false })
export const fetchExercise = (id) =>
  request(`/api/catalog/exercises/${id}/`, { auth: false })
export const sendConsultation = (data) =>
  request('/api/catalog/consult/', { method: 'POST', body: data, auth: false })

// ---- расписание ----
export const fetchSessions = (query) =>
  request(withQuery('/api/schedule/sessions/', query), { auth: false })
export const fetchSessionMonths = (query) =>
  request(withQuery('/api/schedule/sessions/months/', query), { auth: false })
export const fetchTrainers = () => request('/api/schedule/trainers/', { auth: false })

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
