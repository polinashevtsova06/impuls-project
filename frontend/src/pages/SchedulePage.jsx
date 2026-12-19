import { useSearchParams } from 'react-router'
import { fetchServices, fetchSessionMonths, fetchSessions, fetchTrainers } from '../api.js'
import ConsultForm from '../components/ConsultForm.jsx'
import Field from '../components/Field.jsx'
import LoadError from '../components/LoadError.jsx'
import SessionCard from '../components/SessionCard.jsx'
import { DAYS_PER_PAGE, DIFFICULTIES } from '../constants.js'
import { useCart } from '../context/CartContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'
import { groupByDay, parsePage } from '../utils/schedule.js'

function SchedulePage() {
  useDocumentTitle('Расписание')
  const [params, setParams] = useSearchParams()
  const service = params.get('service') ?? ''
  const trainer = params.get('trainer') ?? ''
  const difficulty = params.get('difficulty') ?? ''
  const monthParam = params.get('month') ?? ''
  const page = parsePage(params.get('page'))
  const { has, addSession, removeSession } = useCart()

  const services = useFetch(fetchServices, 'services')
  const trainers = useFetch(fetchTrainers, 'trainers')

  const filters = new URLSearchParams()
  if (service) filters.set('service', service)
  if (trainer) filters.set('trainer', trainer)
  if (difficulty) filters.set('difficulty', difficulty)
  const filterQuery = filters.toString()

  const months = useFetch(() => fetchSessionMonths(filterQuery), filterQuery)
  const monthList = months.data ?? []
  const month = monthList.some((item) => item.value === monthParam) ? monthParam : (monthList[0]?.value ?? '')
  const sessionsQuery = month ? `${filterQuery}${filterQuery ? '&' : ''}month=${month}` : ''
  const sessions = useFetch(
    () => (month ? fetchSessions(sessionsQuery) : Promise.resolve([])),
    `${sessionsQuery}|${months.isLoading}`,
  )

  const days = groupByDay(sessions.data ?? [])
  const pages = Math.max(1, Math.ceil(days.length / DAYS_PER_PAGE))
  const currentPage = Math.min(page, pages)
  const visibleDays = days.slice((currentPage - 1) * DAYS_PER_PAGE, currentPage * DAYS_PER_PAGE)

  function updateParams(changes) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const [name, value] of Object.entries({ page: '', ...changes })) {
        if (value) {
          next.set(name, value)
        } else {
          next.delete(name)
        }
      }
      return next
    })
  }

  const error = months.error ?? sessions.error
  const isLoading = months.isLoading || sessions.isLoading

  return (
    <div className="container">
      <h1 className="section-title">Расписание</h1>
      <p className="schedule__intro">
        На этой странице можно ознакомиться только с расписанием групповых тренировок в тренажерном зале и бассейне.
        Для ознакомления с актуальной информацией по индивидуальным: заполните форму ниже.
      </p>
      {month && <p className="schedule__year">{month.slice(0, 4)}</p>}

      <form className="filters" onSubmit={(event) => event.preventDefault()}>
        <Field label="Услуга" name="service" as="select" value={service} onChange={(event) => updateParams({ service: event.target.value })}>
          <option value="">Все услуги</option>
          {(services.data ?? []).map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </Field>
        <Field label="Месяц" name="month" as="select" value={month} onChange={(event) => updateParams({ month: event.target.value })}>
          {monthList.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </Field>
        <Field label="Тренер" name="trainer" as="select" value={trainer} onChange={(event) => updateParams({ trainer: event.target.value })}>
          <option value="">Все тренеры</option>
          {(trainers.data ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Field>
        <Field label="Сложность" name="difficulty" as="select" value={difficulty} onChange={(event) => updateParams({ difficulty: event.target.value })}>
          <option value="">Любая сложность</option>
          {DIFFICULTIES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
      </form>

      {error ? (
        <LoadError
          error={error}
          onRetry={() => {
            months.reload()
            sessions.reload()
          }}
        />
      ) : isLoading ? (
        <div className="days" aria-hidden="true">
          {[1, 2, 3].map((number) => (
            <div key={number} className="slot slot--skeleton" />
          ))}
        </div>
      ) : visibleDays.length === 0 ? (
        <p className="empty">Подходящих занятий не найдено. Попробуйте изменить фильтры.</p>
      ) : (
        <div className="schedule__wrap">
          <button
            type="button"
            className="arrow"
            aria-label="Предыдущие дни"
            disabled={currentPage <= 1}
            onClick={() => updateParams({ page: currentPage > 2 ? String(currentPage - 1) : '' })}
          >
            ‹
          </button>
          <div className="days">
            {visibleDays.map((day) => (
              <div key={day.key} className="day">
                {day.sessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    inCart={has(session.id)}
                    onAdd={addSession}
                    onRemove={removeSession}
                  />
                ))}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="arrow"
            aria-label="Следующие дни"
            disabled={currentPage >= pages}
            onClick={() => updateParams({ page: String(currentPage + 1) })}
          >
            ›
          </button>
        </div>
      )}

      {services.data && (
        <div className="section">
          <ConsultForm title="Хочу заниматься индивидуально!" services={services.data} />
        </div>
      )}
    </div>
  )
}

export default SchedulePage
