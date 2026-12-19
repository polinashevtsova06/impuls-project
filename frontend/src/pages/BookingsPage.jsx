import { Link } from 'react-router'
import { fetchBookings } from '../api.js'
import BookingStatus from '../components/BookingStatus.jsx'
import LoadError from '../components/LoadError.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'
import { formatDateTime, formatPrice } from '../utils/format.js'

function BookingsPage() {
  useDocumentTitle('Мои записи')
  const { data: bookings, error, isLoading, reload } = useFetch(fetchBookings, 'bookings')

  return (
    <div className="container">
      <h1 className="section-title section-title--left">Мои записи</h1>
      {error ? (
        <LoadError error={error} onRetry={reload} />
      ) : isLoading ? (
        <p className="status">Загружаем записи…</p>
      ) : bookings.length === 0 ? (
        <p className="empty">
          Записей пока нет.{' '}
          <Link className="underline" to="/schedule">
            Выбрать занятие
          </Link>
        </p>
      ) : (
        <ul className="booking-list">
          {bookings.map((booking) => (
            <li key={booking.id} className="booking">
              <div className="booking__head">
                <Link className="underline" to={`/bookings/${booking.id}`}>
                  Запись №{booking.id}
                </Link>
                <span>от {formatDateTime(booking.created_at)}</span>
                <BookingStatus status={booking.status} label={booking.status_display} />
              </div>
              <p className="muted">
                Занятий: {booking.items.length}. Итого: {formatPrice(booking.total)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BookingsPage
