import { useEffect, useState } from 'react'

function readValue(key, initialValue) {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? initialValue : JSON.parse(saved)
  } catch {
    return initialValue
  }
}

/** Как useState, но значение сохраняется в localStorage и восстанавливается после перезагрузки. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readValue(key, initialValue))

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // хранилище недоступно или переполнено: работаем без сохранения
    }
  }, [key, value])

  return [value, setValue]
}
