/** Ошибка загрузки с кнопкой «Повторить». */
function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>Не удалось загрузить данные. {error.message}</p>
      <button type="button" className="btn btn--small" onClick={onRetry}>
        Повторить
      </button>
    </div>
  )
}

export default LoadError
