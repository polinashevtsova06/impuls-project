import { useEffect } from 'react'
import { useCart } from '../context/CartContext.js'

/** Заголовок вкладки: «(2) Расписание — Импульс», число в скобках: выбранные занятия. */
export function useDocumentTitle(title) {
  const { count } = useCart()

  useEffect(() => {
    const prefix = count > 0 ? `(${count}) ` : ''
    document.title = `${prefix}${title} — Импульс`
  }, [title, count])
}
