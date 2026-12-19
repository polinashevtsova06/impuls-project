import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { clearTokens, getAccessToken, saveTokens } from '../utils/tokenStorage.js'
import { AuthContext } from './AuthContext.js'

function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // пока проверяем сохраненный токен, защищенные страницы ждут и не «выбрасывают» пользователя
  const [status, setStatus] = useState(() => (getAccessToken() ? 'checking' : 'ready'))

  useEffect(() => {
    api.setUnauthorizedHandler(() => setUser(null))
  }, [])

  useEffect(() => {
    if (!getAccessToken()) {
      return
    }
    let ignore = false
    api
      .fetchMe()
      .then((me) => {
        if (!ignore) {
          setUser(me)
          setStatus('ready')
        }
      })
      .catch((error) => {
        if (ignore) {
          return
        }
        if (error.status === 401) {
          clearTokens()
        }
        setStatus('ready')
      })
    return () => {
      ignore = true
    }
  }, [])

  async function login(username, password) {
    saveTokens(await api.login(username, password))
    setUser(await api.fetchMe())
  }

  async function register(data) {
    await api.register(data)
    await login(data.username, data.password)
  }

  function logout() {
    clearTokens()
    setUser(null)
  }

  const value = { user, setUser, status, login, register, logout }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
