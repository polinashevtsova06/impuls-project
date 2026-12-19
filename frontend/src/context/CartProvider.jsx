import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { CartContext } from './CartContext.js'

/** Выбранные занятия: хранится только список номеров, цены и места всегда берутся с сервера. */
function CartProvider({ children }) {
  const [stored, setIds] = useLocalStorage('impuls-cart', [])
  const ids = Array.isArray(stored) ? stored.filter(Number.isInteger) : []

  function addSession(id) {
    setIds((current) => (current.includes(id) ? current : [...current, id]))
  }

  function removeSession(id) {
    setIds((current) => current.filter((item) => item !== id))
  }

  function clearCart() {
    setIds([])
  }

  const value = {
    ids,
    count: ids.length,
    has: (id) => ids.includes(id),
    addSession,
    removeSession,
    clearCart,
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
