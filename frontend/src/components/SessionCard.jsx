import { formatDay, formatTime, formatPrice } from '../utils/format.js'

function SessionCard({ session, inCart, onAdd, onRemove }) {
  return (
    <div className={`slot${inCart ? ' slot--selected' : ''}`}>
      <div className="slot__date">{formatDay(session.starts_at)}</div>
      <div className="slot__time">{formatTime(session.starts_at)}</div>
      <div className="slot__end">{formatTime(session.ends_at)}</div>
      <div>{session.service_name}</div>
      <div className="muted">
        {session.trainer_name} · {session.difficulty_display}
      </div>
      <div className="slot__price">{formatPrice(session.price)}</div>
      <div className="muted">Свободно мест: {session.places_left}</div>
      {inCart ? (
        <button type="button" className="btn btn--wide btn--outline" onClick={() => onRemove(session.id)}>
          Выбрано: убрать
        </button>
      ) : session.places_left > 0 ? (
        <button type="button" className="btn btn--wide" onClick={() => onAdd(session.id)}>
          Записаться
        </button>
      ) : (
        <button type="button" className="btn btn--wide btn--disabled" disabled>
          Мест нет
        </button>
      )}
    </div>
  )
}

export default SessionCard
