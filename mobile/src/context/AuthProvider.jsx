import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { clearTokens, loadTokens, saveTokens } from '../storage/tokens.js'
import { AuthContext } from './AuthContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // хранилище токенов асинхронное, поэтому всегда начинаем с проверки
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null))
  }, [])

  useEffect(() => {
    let ignore = false

    async function restoreSession() {
      try {
        if (await loadTokens()) {
          const me = await api.fetchMe()
          if (!ignore) {
            setUser(me)
          }
        }
      } catch (error) {
        // сервер недоступен: токены оставляем, пользователь сможет войти позже; 401: очищаем
        if (error.status === 401) {
          await clearTokens()
        }
      } finally {
        if (!ignore) {
          setStatus('ready')
        }
      }
    }

    restoreSession()
    return () => {
      ignore = true
    }
  }, [])

  async function login(username, password) {
    await saveTokens(await api.login(username, password))
    setUser(await api.fetchMe())
  }

  async function register(data) {
    await api.register(data)
    await login(data.username, data.password)
  }

  async function logout() {
    await clearTokens()
    setUser(null)
  }

  const value = { user, setUser, status, login, register, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
