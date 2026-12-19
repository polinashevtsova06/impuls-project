import { formatDateTime, formatPrice, formatTime } from '../utils/format.js'

/** Строки выбранных занятий: дата, услуга, «1 посещение», цена. */
function CartLines({ sessions, onRemove }) {
  return (
    <ul className="cost-lines">
      {sessions.map((session) => (
        <li key={session.id} className="cost-line">
          <div className="cost-line__date">
            {formatDateTime(session.starts_at)} - {formatTime(session.ends_at)}
          </div>
          <div className="cost-line__row">
            <span>{session.service_name}</span>
            <span className="cost-line__qty">1 посещение</span>
            <span className="cost-line__price">{formatPrice(session.price)}</span>
            {onRemove && (
              <button type="button" className="link-button" onClick={() => onRemove(session.id)}>
                Убрать
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default CartLines
