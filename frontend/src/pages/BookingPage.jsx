import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { cancelBooking, fetchBooking } from '../api.js'
import BookingStatus from '../components/BookingStatus.jsx'
import LoadError from '../components/LoadError.jsx'
import { PHONE } from '../constants.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'
import { formatDateTime, formatPrice, formatTime } from '../utils/format.js'

function BookingPage() {
  const { bookingId } = useParams()
  const { data, error, isLoading, reload } = useFetch(() => fetchBooking(bookingId), bookingId)
  const [updated, setUpdated] = useState(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)
  useDocumentTitle(`Запись №${bookingId}`)

  // после отмены показываем свежий ответ сервера
  const booking = updated && data && updated.id === data.id ? updated : data

  async function cancel() {
    if (!window.confirm('Отменить запись?')) {
      return
    }
    setIsCancelling(true)
    setCancelError(null)
    try {
      setUpdated(await cancelBooking(bookingId))
    } catch (caught) {
      setCancelError(caught.message)
    } finally {
      setIsCancelling(false)
    }
  }

  if (error?.status === 404) {
    return (
      <div className="container page-message">
        <h1 className="section-title">Запись не найдена</h1>
        <Link className="btn" to="/bookings">
          Мои записи
        </Link>
      </div>
    )
  }
  if (error) {
    return (
      <div className="container">
        <LoadError error={error} onRetry={reload} />
      </div>
    )
  }
  if (isLoading) {
    return <p className="container status">Загружаем запись…</p>
  }

  return (
    <div className="container">
      <Link className="back-link" to="/bookings">
        Вернуться к записям
      </Link>
      <h1 className="section-title section-title--left">Запись №{booking.id}</h1>

      <div className="booking">
        <div className="booking__head">
          <span>Создана {formatDateTime(booking.created_at)}</span>
          <BookingStatus status={booking.status} label={booking.status_display} />
        </div>
        <ul className="cost-lines">
          {booking.items.map((item) => (
            <li key={item.id} className="booking__row">
              <span>
                {formatDateTime(item.session.starts_at)} - {formatTime(item.session.ends_at)}
              </span>
              <span>{item.session.service_name}</span>
              <span className="muted">{item.session.trainer_name}</span>
              <BookingStatus status={item.status} label={item.status_display} />
              <span className="booking__price">{formatPrice(item.price)}</span>
            </li>
          ))}
        </ul>
        <p className="booking__total">Итого: {formatPrice(booking.total)}</p>
      </div>

      {cancelError && (
        <p className="form-error" role="alert">
          {cancelError}
        </p>
      )}
      {booking.can_cancel ? (
        <button type="button" className="btn btn--outline" disabled={isCancelling} onClick={cancel}>
          {isCancelling ? 'Отменяем…' : 'Отменить запись'}
        </button>
      ) : (
        <p className="muted">Отмена или перенос посещения: {PHONE}.</p>
      )}
    </div>
  )
}

export default BookingPage
