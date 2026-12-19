import { useEffect, useState } from 'react'

/** Возвращает value с задержкой: меняется, только когда значение не менялось delay мс. */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
