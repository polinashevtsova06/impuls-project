import { dayKey } from './format.js'

/** Группирует занятия (уже отсортированные по времени) по дням: [{ key, sessions }]. */
export function groupByDay(sessions) {
  const days = []
  for (const session of sessions) {
    const key = dayKey(session.starts_at)
    const last = days[days.length - 1]
    if (last && last.key === key) {
      last.sessions.push(session)
    } else {
      days.push({ key, sessions: [session] })
    }
  }
  return days
}

/** Пары выбранных занятий, которые пересекаются по времени. */
export function findOverlaps(sessions) {
  const pairs = []
  for (let i = 0; i < sessions.length; i += 1) {
    for (let j = i + 1; j < sessions.length; j += 1) {
      const a = sessions[i]
      const b = sessions[j]
      if (a.starts_at < b.ends_at && b.starts_at < a.ends_at) {
        pairs.push([a, b])
      }
    }
  }
  return pairs
}

/** Положительное целое из параметра адреса; мусор превращается в 1. */
export function parsePage(value) {
  const page = Number.parseInt(value ?? '1', 10)
  return Number.isInteger(page) && page > 0 ? page : 1
}
