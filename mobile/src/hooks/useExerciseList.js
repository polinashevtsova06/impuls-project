import { useCallback, useEffect, useState } from 'react'
import { fetchExercises } from '../api.js'
import { loadCache, saveCache } from '../storage/cache.js'
import { buildQuery } from '../utils/query.js'

const empty = { key: null, items: [], page: 0, hasMore: false, error: null, offline: false }

/**
 * Каталог упражнений с бесконечной прокруткой (страницы по 8 с сервера) и обновлением «потянуть».
 * Если сервер недоступен, показывается последний сохраненный первый экран.
 */
export function useExerciseList(filters) {
  const key = buildQuery(filters)
  const [state, setState] = useState(empty)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    fetchExercises({ ...filters, page: 1 })
      .then((data) => {
        if (ignore) return
        setState({ key, items: data.results, page: 1, hasMore: data.next !== null, error: null, offline: false })
        saveCache(`exercises.${key}`, data)
      })
      .catch(async (error) => {
        const cached = error.status === undefined ? await loadCache(`exercises.${key}`) : null
        if (ignore) return
        if (cached) {
          setState({ key, items: cached.results, page: 1, hasMore: false, error: null, offline: true })
        } else {
          setState({ ...empty, key, error })
        }
      })
      .finally(() => {
        if (!ignore) setRefreshing(false)
      })
    return () => {
      ignore = true
    }
    // filters пересоздается при каждой отрисовке, поэтому следим за его строковым видом key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  const loadMore = useCallback(async () => {
    if (state.key !== key || !state.hasMore || loadingMore) return
    setLoadingMore(true)
    try {
      const data = await fetchExercises({ ...filters, page: state.page + 1 })
      setState((current) =>
        current.key === key
          ? { ...current, items: [...current.items, ...data.results], page: current.page + 1, hasMore: data.next !== null }
          : current,
      )
    } catch {
      // лишняя страница не загрузилась: остановим подгрузку, список остается на экране
      setState((current) => ({ ...current, hasMore: false }))
    } finally {
      setLoadingMore(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, key, loadingMore])

  return {
    items: state.items,
    error: state.error,
    offline: state.offline,
    isLoading: state.key !== key,
    refreshing,
    loadingMore,
    loadMore,
    reload: () => {
      setState(empty)
      setAttempt((value) => value + 1)
    },
    refresh: () => {
      setRefreshing(true)
      setAttempt((value) => value + 1)
    },
  }
}
