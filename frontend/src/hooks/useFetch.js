import { useEffect, useRef, useState } from 'react'

/**
 * Загрузка данных: const { data, error, isLoading, reload } = useFetch(loader, key).
 * Запрос повторяется, когда меняется key. Ответ устаревшего запроса (гонка) отбрасывается.
 */
export function useFetch(loader, key) {
  const [result, setResult] = useState({ requestKey: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const loaderRef = useRef(loader)
  const requestKey = `${key}#${attempt}`

  useEffect(() => {
    loaderRef.current = loader
  })

  useEffect(() => {
    let ignore = false
    loaderRef
      .current()
      .then((data) => {
        if (!ignore) {
          setResult({ requestKey, data, error: null })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ requestKey, data: null, error })
        }
      })
    return () => {
      ignore = true
    }
  }, [requestKey])

  const isLoading = result.requestKey !== requestKey
  return {
    data: isLoading ? null : result.data,
    error: isLoading ? null : result.error,
    isLoading,
    reload: () => setAttempt((value) => value + 1),
  }
}
