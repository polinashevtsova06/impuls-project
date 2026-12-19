import { formatDateTime } from '../utils/format.js'
import { findOverlaps } from '../utils/schedule.js'

/** Подсказки по правилам записи: показываем до отправки на сервер. */
function CartHints({ sessions, missingIds, onDropMissing }) {
  const overlaps = findOverlaps(sessions)
  const fewPlaces = sessions.filter((session) => session.places_left <= 3)

  return (
    <>
      {missingIds.length > 0 && (
        <div className="hint hint--warning" role="alert">
          <p>Некоторые выбранные занятия уже недоступны: прошли, скрыты или заполнены.</p>
          <button type="button" className="btn btn--small" onClick={onDropMissing}>
            Убрать недоступные
          </button>
        </div>
      )}
      {overlaps.map(([a, b]) => (
        <p key={`${a.id}-${b.id}`} className="hint">
          Занятия {formatDateTime(a.starts_at)} и {formatDateTime(b.starts_at)} пересекаются по времени:
          посетить оба не получится.
        </p>
      ))}
      {fewPlaces.map((session) => (
        <p key={session.id} className="hint">
          На занятие {formatDateTime(session.starts_at)} осталось мест: {session.places_left}.
        </p>
      ))}
    </>
  )
}

export default CartHints
