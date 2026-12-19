import { formatDateTime, formatDay, formatPrice, formatTime } from '../utils/format.js'
import { buildQuery } from '../utils/query.js'
import { findOverlaps, groupByDay } from '../utils/schedule.js'

const session = (id, start, end) => ({ id, starts_at: start, ends_at: end })

describe('format', () => {
  it('показывает московское время независимо от пояса телефона', () => {
    expect(formatTime('2030-12-02T07:00:00Z')).toBe('10:00')
    expect(formatTime('2030-12-02T10:00:00+03:00')).toBe('10:00')
    expect(formatDateTime('2030-12-02T10:30:00+03:00')).toBe('02.12.30 10:30')
  })

  it('день недели и месяц по-русски', () => {
    expect(formatDay('2030-12-02T10:00:00+03:00')).toBe('пн, 2 дек.')
  })

  it('поздний вечер по UTC уже следующий день в Москве', () => {
    expect(formatDateTime('2030-12-01T22:30:00Z')).toBe('02.12.30 01:30')
  })

  it('цена с пробелом-разделителем и знаком рубля', () => {
    expect(formatPrice(600)).toBe('600\u00a0₽')
    expect(formatPrice(12500)).toBe('12\u00a0500\u00a0₽')
  })
})

describe('schedule', () => {
  it('группирует занятия по дням', () => {
    const days = groupByDay([
      session(1, '2030-12-02T10:00:00+03:00', '2030-12-02T11:00:00+03:00'),
      session(2, '2030-12-02T19:00:00+03:00', '2030-12-02T20:00:00+03:00'),
      session(3, '2030-12-03T10:00:00+03:00', '2030-12-03T11:00:00+03:00'),
    ])
    expect(days.map((day) => [day.key, day.data.map((item) => item.id)])).toEqual([
      ['2030-12-02', [1, 2]],
      ['2030-12-03', [3]],
    ])
  })

  it('находит пересекающиеся занятия, но не соседние', () => {
    const a = session(1, '2030-12-02T10:00:00+03:00', '2030-12-02T11:00:00+03:00')
    const b = session(2, '2030-12-02T10:30:00+03:00', '2030-12-02T11:30:00+03:00')
    const c = session(3, '2030-12-02T11:00:00+03:00', '2030-12-02T12:00:00+03:00')
    const pairs = findOverlaps([a, b, c])
    expect(pairs.map(([x, y]) => [x.id, y.id])).toEqual([
      [1, 2],
      [2, 3],
    ])
  })
})

describe('buildQuery', () => {
  it('кодирует значения и пропускает пустые', () => {
    expect(buildQuery({ search: 'жим лёжа', service: '', page: 2, none: undefined })).toBe(
      'search=%D0%B6%D0%B8%D0%BC%20%D0%BB%D1%91%D0%B6%D0%B0&page=2',
    )
  })
})
