import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { createBooking } from '../api.js'
import CartHints from '../components/CartHints.jsx'
import CartLines from '../components/CartLines.jsx'
import LoadError from '../components/LoadError.jsx'
import { useCart } from '../context/CartContext.js'
import { useCartSessions } from '../hooks/useCartSessions.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatPrice } from '../utils/format.js'

function CheckoutPage() {
  useDocumentTitle('Подтверждение записи')
  const { count, clearCart, removeSession } = useCart()
  const { sessions, missingIds, isLoading, error, reload } = useCartSessions()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedId, setPlacedId] = useState(null)

  // после успеха переходим на страницу записи; проверка пустой корзины стоит ниже, чтобы не мешать
  if (placedId !== null) {
    return <Navigate to={`/bookings/${placedId}`} replace />
  }
  if (count === 0) {
    return <Navigate to="/cart" replace />
  }

  const total = sessions.reduce((sum, session) => sum + session.price, 0)
  const canSubmit = !isLoading && sessions.length > 0 && missingIds.length === 0

  async function confirm() {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      // отправляем только номера занятий: цены и суммы сервер берет из базы
      const booking = await createBooking(sessions.map((session) => session.id))
      setPlacedId(booking.id)
      clearCart()
    } catch (caught) {
      setSubmitError(caught.message)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container">
      <h1 className="section-title">Подтверждение записи</h1>
      {error ? (
        <LoadError error={error} onRetry={reload} />
      ) : isLoading ? (
        <p className="status">Загружаем выбранные занятия…</p>
      ) : (
        <>
          <CartHints
            sessions={sessions}
            missingIds={missingIds}
            onDropMissing={() => missingIds.forEach(removeSession)}
          />
          <CartLines sessions={sessions} />
          <p className="cost-total">Итого: {formatPrice(total)}</p>
          <p className="muted center">Оплата в клубе перед посещением.</p>
          {submitError && (
            <p className="form-error center" role="alert">
              {submitError}
            </p>
          )}
          <div className="center">
            <button type="button" className="btn" disabled={!canSubmit || isSubmitting} onClick={confirm}>
              {isSubmitting ? 'Записываем…' : 'Подтвердить запись'}
            </button>
          </div>
          <p className="center">
            <Link className="underline" to="/cart">
              Вернуться к выбору
            </Link>
          </p>
        </>
      )}
    </div>
  )
}

export default CheckoutPage
