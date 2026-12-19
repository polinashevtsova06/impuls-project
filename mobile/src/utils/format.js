// Клуб в Москве: UTC+3 без перехода на летнее время. Считаем вручную, чтобы не зависеть от Intl
// (на разных телефонах и движках его поддержка отличается).
const MOSCOW_OFFSET_MS = 3 * 60 * 60 * 1000
const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']
const MONTHS = ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.']

const two = (value) => String(value).padStart(2, '0')

function moscow(iso) {
  return new Date(Date.parse(iso) + MOSCOW_OFFSET_MS)
}

export function formatPrice(value) {
  const rounded = String(Math.round(Number(value)))
  return `${rounded.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0₽`
}

export function formatTime(iso) {
  const date = moscow(iso)
  return `${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`
}

export function formatDay(iso) {
  const date = moscow(iso)
  return `${WEEKDAYS[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
}

export function formatDateTime(iso) {
  const date = moscow(iso)
  const day = `${two(date.getUTCDate())}.${two(date.getUTCMonth() + 1)}.${String(date.getUTCFullYear()).slice(2)}`
  return `${day} ${formatTime(iso)}`
}

/** «2026-12-05»: ключ для группировки занятий по дням (по московскому времени). */
export function dayKey(iso) {
  const date = moscow(iso)
  return `${date.getUTCFullYear()}-${two(date.getUTCMonth() + 1)}-${two(date.getUTCDate())}`
}
