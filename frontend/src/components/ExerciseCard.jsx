import { Link } from 'react-router'

function ExerciseCard({ exercise }) {
  return (
    <article className="card">
      <img
        className="card__image"
        src={exercise.image ?? '/no-image.svg'}
        alt=""
        loading="lazy"
      />
      <div className="card__body">
        <h2 className="card__title">
          <Link to={`/exercises/${exercise.id}`}>{exercise.name}</Link>
        </h2>
        <p className="muted">{exercise.service_name}</p>
        <div className="tags">
          <span className="tag">{exercise.muscle_group_display}</span>
          <span className="tag">{exercise.difficulty_display}</span>
          <span className="tag tag--accent">{exercise.duration_min} мин</span>
        </div>
      </div>
    </article>
  )
}

export function ExerciseSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__image" />
      <div className="card__body">
        <div className="skeleton-line" />
        <div className="skeleton-line skeleton-line--short" />
      </div>
    </div>
  )
}

export default ExerciseCard
