import { useEffect, useRef, useState } from 'react'

/**
 * Загрузка данных: { data, error, isLoading, isRefreshing, reload }.
 * Смена key: новая загрузка (старые данные скрыты). reload(): обновление, старые данные остаются на экране.
 * Ответ устаревшего запроса отбрасывается.
 */
export function useFetch(loader, key) {
  const [result, setResult] = useState({ key: null, attempt: -1, data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const loaderRef = useRef(loader)

  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    let ignore = false
    loaderRef
      .current()
      .then((data) => {
        if (!ignore) setResult({ key, attempt, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult({ key, attempt, data: null, error })
      })
    return () => {
      ignore = true
    }
  }, [key, attempt])

  const isLoading = result.key !== key
  const isRefreshing = !isLoading && result.attempt !== attempt
  return {
    data: isLoading ? null : result.data,
    error: isLoading || isRefreshing ? null : result.error,
    isLoading,
    isRefreshing,
    reload: () => setAttempt((value) => value + 1),
  }
}
