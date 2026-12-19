function Pagination({ page, pages, onChange }) {
  if (pages <= 1) {
    return null
  }
  const numbers = Array.from({ length: pages }, (_, index) => index + 1)
  return (
    <nav className="pagination" aria-label="Страницы">
      {page > 1 && (
        <button type="button" className="pagination__item" onClick={() => onChange(page - 1)}>
          ←
        </button>
      )}
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          className={`pagination__item${number === page ? ' pagination__item--active' : ''}`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      {page < pages && (
        <button type="button" className="pagination__item" onClick={() => onChange(page + 1)}>
          →
        </button>
      )}
    </nav>
  )
}

export default Pagination
