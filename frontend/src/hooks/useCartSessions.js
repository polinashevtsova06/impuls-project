import { fetchSessions } from '../api.js'
import { useCart } from '../context/CartContext.js'
import { useFetch } from './useFetch.js'

/** Выбранные занятия с актуальными данными с сервера и список номеров, которые уже недоступны. */
export function useCartSessions() {
  const { ids } = useCart()
  const key = ids.join(',')
  const state = useFetch(
    () => (ids.length > 0 ? fetchSessions(`ids=${key}`) : Promise.resolve([])),
    key,
  )

  const found = state.data ?? []
  const foundIds = new Set(found.map((session) => session.id))
  return {
    ...state,
    sessions: found.filter((session) => ids.includes(session.id)),
    missingIds: state.data ? ids.filter((id) => !foundIds.has(id)) : [],
  }
}
