import { dayKey } from './format.js'

/** Занятия (уже отсортированные по времени) → разделы для SectionList: [{ key, data }]. */
export function groupByDay(sessions) {
  const sections = []
  for (const session of sessions) {
    const key = dayKey(session.starts_at)
    const last = sections[sections.length - 1]
    if (last && last.key === key) {
      last.data.push(session)
    } else {
      sections.push({ key, data: [session] })
    }
  }
  return sections
}

/** Пары выбранных занятий, которые пересекаются по времени. */
export function findOverlaps(sessions) {
  const pairs = []
  for (let i = 0; i < sessions.length; i += 1) {
    for (let j = i + 1; j < sessions.length; j += 1) {
      const a = sessions[i]
      const b = sessions[j]
      if (Date.parse(a.starts_at) < Date.parse(b.ends_at) && Date.parse(b.starts_at) < Date.parse(a.ends_at)) {
        pairs.push([a, b])
      }
    }
  }
  return pairs
}
