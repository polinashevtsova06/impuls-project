import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { fetchExercise, fetchExercises } from '../api.js'
import ExerciseCard from '../components/ExerciseCard.jsx'
import LoadError from '../components/LoadError.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useFetch } from '../hooks/useFetch.js'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed.js'

function SimilarExercises({ exercise }) {
  const query = `service=${encodeURIComponent(exercise.service_slug)}`
  const { data } = useFetch(() => fetchExercises(query), query)
  const similar = (data?.results ?? []).filter((item) => item.id !== exercise.id).slice(0, 3)
  if (similar.length === 0) {
    return null
  }
  return (
    <section className="section">
      <h2 className="section-title section-title--left">Похожие упражнения</h2>
      <div className="grid">
        {similar.map((item) => (
          <ExerciseCard key={item.id} exercise={item} />
        ))}
      </div>
    </section>
  )
}

function ExercisePage() {
  const { exerciseId } = useParams()
  const { data: exercise, error, isLoading, reload } = useFetch(() => fetchExercise(exerciseId), exerciseId)
  const { remember } = useRecentlyViewed()
  useDocumentTitle(exercise ? exercise.name : 'Упражнение')

  useEffect(() => {
    if (exercise) {
      remember(exercise)
    }
  }, [exercise, remember])

  if (error?.status === 404) {
    return (
      <div className="container page-message">
        <h1 className="section-title">Упражнение не найдено</h1>
        <Link className="btn" to="/exercises">
          В каталог
        </Link>
      </div>
    )
  }
  if (error) {
    return (
      <div className="container">
        <LoadError error={error} onRetry={reload} />
      </div>
    )
  }
  if (isLoading) {
    return <p className="container status">Загружаем упражнение…</p>
  }

  return (
    <div className="container">
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link to="/exercises">Каталог</Link> /{' '}
        <Link to={`/exercises?service=${exercise.service_slug}`}>{exercise.service_name}</Link> / {exercise.name}
      </nav>

      <div className="detail">
        <img className="detail__image" src={exercise.image ?? '/no-image.svg'} alt={exercise.name} />
        <div>
          <h1 className="section-title section-title--left">{exercise.name}</h1>
          <dl className="facts">
            <dt>Услуга</dt>
            <dd>{exercise.service_name}</dd>
            <dt>Группа мышц</dt>
            <dd>{exercise.muscle_group_display}</dd>
            <dt>Сложность</dt>
            <dd>{exercise.difficulty_display}</dd>
            <dt>Длительность</dt>
            <dd>{exercise.duration_min} мин</dd>
          </dl>
          <p>{exercise.description || 'Описание появится позже.'}</p>
          <Link className="btn" to={`/schedule?service=${exercise.service_slug}`}>
            Выбрать занятие
          </Link>
        </div>
      </div>

      <SimilarExercises exercise={exercise} />
    </div>
  )
}

export default ExercisePage
