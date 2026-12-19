import { Link } from 'react-router'
import CartHints from '../components/CartHints.jsx'
import CartLines from '../components/CartLines.jsx'
import LoadError from '../components/LoadError.jsx'
import { PHONE } from '../constants.js'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'
import { useCartSessions } from '../hooks/useCartSessions.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { formatPrice } from '../utils/format.js'

function CartPage() {
  useDocumentTitle('Стоимость')
  const { user } = useAuth()
  const { removeSession } = useCart()
  const { sessions, missingIds, isLoading, error, reload } = useCartSessions()
  const total = sessions.reduce((sum, session) => sum + session.price, 0)

  return (
    <div className="container">
      <h1 className="section-title cost__title">Энергия. Процесс. Результат</h1>

      <div className="notice">
        Перед вами представлены выбранные услуги, их количество и стоимость. Для отмены или при необходимости
        перенести посещение просьба обращаться по телефону {PHONE}. Оплата услуг осуществляется в клубе перед
        посещением. После нажатия кнопки «Начать тренироваться!» мы увидим вашу запись и будем ждать у нас с
        нетерпением!
      </div>

      {error ? (
        <LoadError error={error} onRetry={reload} />
      ) : isLoading ? (
        <p className="status">Считаем стоимость…</p>
      ) : (
        <>
          <CartHints
            sessions={sessions}
            missingIds={missingIds}
            onDropMissing={() => missingIds.forEach(removeSession)}
          />
          {sessions.length === 0 ? (
            <p className="empty">
              Вы пока ничего не выбрали.{' '}
              <Link className="underline" to="/schedule">
                Перейти к расписанию
              </Link>
            </p>
          ) : (
            <>
              <CartLines sessions={sessions} onRemove={removeSession} />
              <p className="cost-total">Итого: {formatPrice(total)}</p>
              <div className="center">
                {user ? (
                  <Link className="btn" to="/checkout">
                    Начать тренироваться!
                  </Link>
                ) : (
                  <>
                    <Link className="btn" to="/login" state={{ from: { pathname: '/checkout' } }}>
                      Войти и начать тренироваться
                    </Link>
                    <p className="muted">
                      Нет личного кабинета?{' '}
                      <Link className="underline" to="/register" state={{ from: { pathname: '/checkout' } }}>
                        Зарегистрируйтесь
                      </Link>
                      . Выбранные занятия сохранятся.
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

export default CartPage
