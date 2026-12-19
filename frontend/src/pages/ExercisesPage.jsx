import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { fetchExercises, fetchServices } from '../api.js'
import ExerciseCard, { ExerciseSkeleton } from '../components/ExerciseCard.jsx'
import Field from '../components/Field.jsx'
import LoadError from '../components/LoadError.jsx'
import Pagination from '../components/Pagination.jsx'
import { DIFFICULTIES, MUSCLE_GROUPS, PAGE_SIZE, SORTS } from '../constants.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed.js'
import { parsePage } from '../utils/schedule.js'

function ExercisesPage() {
  useDocumentTitle('Упражнения')
  // условия отбора, поиск, сортировка и номер страницы живут в адресе страницы
  const [params, setParams] = useSearchParams()
  const urlQuery = params.get('q') ?? ''
  const service = params.get('service') ?? ''
  const muscle = params.get('muscle') ?? ''
  const difficulty = params.get('difficulty') ?? ''
  const sort = params.get('sort') ?? 'name'
  const page = parsePage(params.get('page'))

  const [draft, setDraft] = useState(urlQuery)
  const debouncedDraft = useDebounce(draft, 300)
  const pushedQuery = useRef(urlQuery)
  const setParamsRef = useRef(setParams)
  const services = useFetch(fetchServices, 'services')
  const { items: viewed } = useRecentlyViewed()

  useEffect(() => {
    setParamsRef.current = setParams
  })

  // поле поиска → адрес, не чаще чем раз в 300 мс после остановки набора
  useEffect(() => {
    const query = debouncedDraft.trim()
    pushedQuery.current = query
    setParamsRef.current(
      (current) => {
        if ((current.get('q') ?? '') === query) {
          return current
        }
        const next = new URLSearchParams(current)
        if (query) {
          next.set('q', query)
        } else {
          next.delete('q')
        }
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }, [debouncedDraft])

  // адрес → поле поиска (кнопка «Назад», сброс фильтров)
  useEffect(() => {
    if (urlQuery !== pushedQuery.current) {
      pushedQuery.current = urlQuery
      setDraft(urlQuery)
    }
  }, [urlQuery])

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

  function resetFilters() {
    setDraft('')
    setParams(new URLSearchParams())
  }

  const apiParams = new URLSearchParams()
  if (urlQuery) apiParams.set('search', urlQuery)
  if (service) apiParams.set('service', service)
  if (muscle) apiParams.set('muscle', muscle)
  if (difficulty) apiParams.set('difficulty', difficulty)
  apiParams.set('ordering', sort)
  if (page > 1) apiParams.set('page', String(page))
  const apiQuery = apiParams.toString()

  const { data, error, isLoading, reload } = useFetch(() => fetchExercises(apiQuery), apiQuery)
  const pages = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const pageOutOfRange = error?.status === 404 && page > 1

  return (
    <div className="container">
      <h1 className="section-title section-title--left">Упражнения</h1>

      {viewed.length > 0 && (
        <p className="viewed">
          Вы смотрели:{' '}
          {viewed.map((item, index) => (
            <span key={item.id}>
              {index > 0 && ', '}
              <Link className="underline" to={`/exercises/${item.id}`}>
                {item.name}
              </Link>
            </span>
          ))}
        </p>
      )}

      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <Field label="Поиск упражнения" name="q" type="search" value={draft} onChange={(event) => setDraft(event.target.value)} />
        <Field label="Услуга" name="service" as="select" value={service} onChange={(event) => updateParams({ service: event.target.value })}>
          <option value="">Все услуги</option>
          {(services.data ?? []).map((item) => (
            <option key={item.id} value={item.slug}>
              {item.name}
            </option>
          ))}
        </Field>
        <Field label="Группа мышц" name="muscle" as="select" value={muscle} onChange={(event) => updateParams({ muscle: event.target.value })}>
          <option value="">Все группы мышц</option>
          {MUSCLE_GROUPS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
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
        <Field label="Сортировка" name="sort" as="select" value={sort} onChange={(event) => updateParams({ sort: event.target.value })}>
          {SORTS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Field>
        <button type="button" className="link-button filters__reset" onClick={resetFilters}>
          Сбросить
        </button>
      </form>

      {pageOutOfRange ? (
        <div className="load-error" role="alert">
          <p>Такой страницы нет: упражнений меньше.</p>
          <button type="button" className="btn btn--small" onClick={() => updateParams({})}>
            На первую страницу
          </button>
        </div>
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <>
          <p className="muted" aria-live="polite">
            {data ? `Найдено упражнений: ${data.count}` : 'Загружаем…'}
          </p>
          <div className="grid">
            {isLoading
              ? Array.from({ length: 8 }, (_, index) => <ExerciseSkeleton key={index} />)
              : data.results.map((exercise) => <ExerciseCard key={exercise.id} exercise={exercise} />)}
          </div>
          {data && data.results.length === 0 && (
            <div className="empty">
              <p>Ничего не найдено. Попробуйте изменить запрос или сбросить фильтры.</p>
              <button type="button" className="btn btn--small" onClick={resetFilters}>
                Сбросить фильтры
              </button>
            </div>
          )}
          <Pagination page={page} pages={pages} onChange={(number) => updateParams({ page: number > 1 ? String(number) : '' })} />
        </>
      )}
    </div>
  )
}

export default ExercisesPage
