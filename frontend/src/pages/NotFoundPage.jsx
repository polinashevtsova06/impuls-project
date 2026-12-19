import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function NotFoundPage() {
  useDocumentTitle('Страница не найдена')
  return (
    <div className="container page-message">
      <h1 className="section-title">Страница не найдена</h1>
      <p>Такого адреса нет. Проверьте ссылку или вернитесь на главную.</p>
      <Link className="btn" to="/">
        На главную
      </Link>
    </div>
  )
}

export default NotFoundPage
