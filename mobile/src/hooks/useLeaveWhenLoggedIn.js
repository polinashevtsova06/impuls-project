import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext.js'

/** Экран входа или регистрации закрывается сам, когда пользователь вошел. Возвращает параметр next. */
export function useLeaveWhenLoggedIn() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useLocalSearchParams()
  const next = Array.isArray(params.next) ? params.next[0] : params.next

  useEffect(() => {
    if (user) {
      router.replace(next || '/profile')
    }
  }, [user, next, router])

  return next
}
