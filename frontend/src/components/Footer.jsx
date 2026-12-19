import { Link } from 'react-router'
import { PHONE } from '../constants.js'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <Link className="logo" to="/">
          ИМПУЛЬС
        </Link>
        <div>
          <h2 className="footer__title">Клуб</h2>
          <ul className="footer__list">
            <li>
              <Link to="/services">Услуги</Link>
            </li>
            <li>
              <Link to="/schedule">Расписание</Link>
            </li>
            <li>
              <Link to="/cart">Узнать стоимость</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="footer__title">Услуги</h2>
          <ul className="footer__list">
            <li>
              <Link to="/exercises?service=gym">Тренажерный зал</Link>
            </li>
            <li>
              <Link to="/exercises?service=pool">Бассейн</Link>
            </li>
            <li>
              <Link to="/exercises">Все упражнения</Link>
            </li>
          </ul>
        </div>
        <div className="footer__contacts">
          <p>{PHONE}</p>
          <p>Москва</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
