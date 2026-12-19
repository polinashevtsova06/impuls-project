import { useEffect, useState } from 'react'
import { loadCart, saveCart } from '../storage/cart.js'
import { CartContext } from './CartContext.js'

/** Выбранные занятия: хранится только список номеров, цены и места всегда берутся с сервера. */
function CartProvider({ children }) {
  const [ids, setIds] = useState([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    loadCart().then((saved) => {
      setIds((current) => [...new Set([...saved.filter(Number.isInteger), ...current])])
      setLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) {
      saveCart(ids)
    }
  }, [ids, loaded])

  const value = {
    ids,
    count: ids.length,
    has: (id) => ids.includes(id),
    addSession: (id) => setIds((current) => (current.includes(id) ? current : [...current, id])),
    removeSession: (id) => setIds((current) => current.filter((item) => item !== id)),
    clearCart: () => setIds([]),
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export default CartProvider
