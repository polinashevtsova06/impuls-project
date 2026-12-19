import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import Field from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function LoginPage() {
  useDocumentTitle('Личный кабинет')
  const { user, login } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from = location.state?.from
  const target = from ? `${from.pathname}${from.search ?? ''}` : '/bookings'

  if (user) {
    return <Navigate to={target} replace />
  }

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = {}
    if (!form.username.trim()) found.username = 'Введите логин.'
    if (!form.password) found.password = 'Введите пароль.'
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setIsSubmitting(true)
    try {
      await login(form.username.trim(), form.password)
    } catch (error) {
      setErrors({ form: error.message })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container auth">
      <Link className="back-link" to="/">
        Вернуться на главную страницу
      </Link>
      <div className="auth__box">
        <h1 className="auth__title">Личный кабинет</h1>
        <form onSubmit={handleSubmit} noValidate>
          <Field label="Логин" name="username" value={form.username} onChange={handleChange} error={errors.username} autoComplete="username" className="auth-input" />
          <Field label="Пароль" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="current-password" className="auth-input" />
          {errors.form && (
            <p className="form-error" role="alert">
              {errors.form}
            </p>
          )}
          <button className="btn auth__btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Входим…' : 'Начать тренировки!'}
          </button>
        </form>
        <Link className="auth__link" to="/register" state={location.state}>
          Нет личного кабинета
        </Link>
      </div>
    </div>
  )
}

export default LoginPage
