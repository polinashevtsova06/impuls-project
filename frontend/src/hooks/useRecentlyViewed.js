import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage.js'

const LIMIT = 4

/** Последние просмотренные упражнения (до четырех, без повторов) в localStorage. */
export function useRecentlyViewed() {
  const [items, setItems] = useLocalStorage('impuls-viewed', [])

  const remember = useCallback(
    (exercise) => {
      setItems((current) =>
        [
          { id: exercise.id, name: exercise.name },
          ...current.filter((item) => item.id !== exercise.id),
        ].slice(0, LIMIT),
      )
    },
    [setItems],
  )

  return { items, remember }
}
