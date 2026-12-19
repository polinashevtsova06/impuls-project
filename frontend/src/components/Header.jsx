import { Link, NavLink } from 'react-router'
import { PHONE } from '../constants.js'
import { useAuth } from '../context/AuthContext.js'
import { useCart } from '../context/CartContext.js'

function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()

  return (
    <header>
      <div className="topbar">
        <div className="container topbar__inner">
          <span>Москва</span>
          <a href={`tel:${PHONE.replace(/[^+\d]/g, '')}`}>{PHONE}</a>
          <span className="topbar__user">
            {user ? (
              <>
                <Link to="/bookings">Мои записи</Link>
                <Link to="/profile">Профиль</Link>
                <button type="button" className="link-button topbar__logout" onClick={logout}>
                  Выйти
                </button>
              </>
            ) : (
              <Link to="/login">Личный кабинет</Link>
            )}
          </span>
        </div>
      </div>

      <nav className="nav" aria-label="Основное меню">
        <div className="container nav__inner">
          <Link className="logo" to="/">
            ИМПУЛЬС
          </Link>
          <div className="nav__links">
            <NavLink to="/services">Услуги</NavLink>
            <NavLink to="/exercises">Упражнения</NavLink>
            <NavLink to="/schedule">Расписание</NavLink>
          </div>
          <Link className="btn btn--small" to="/cart">
            Узнать стоимость{count > 0 ? ` (${count})` : ''}
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default Header
