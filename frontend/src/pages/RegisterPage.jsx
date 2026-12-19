import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import Field from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

// та же проверка, что на сервере (валидаторы паролей Django)
function validate(form) {
  const errors = {}
  if (!form.username.trim()) errors.username = 'Введите логин.'
  if (!form.first_name.trim()) errors.first_name = 'Введите имя.'
  if (!form.last_name.trim()) errors.last_name = 'Введите фамилию.'
  if (form.password.length < 8) {
    errors.password = 'Пароль слишком короткий: не меньше 8 символов.'
  } else if (/^\d+$/.test(form.password)) {
    errors.password = 'Пароль не должен состоять только из цифр.'
  }
  return errors
}

function RegisterPage() {
  useDocumentTitle('Регистрация')
  const { user, register } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', first_name: '', last_name: '', email: '', password: '' })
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
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setIsSubmitting(true)
    try {
      await register({ ...form, username: form.username.trim() })
    } catch (error) {
      // ошибки сервера показываем под теми полями, к которым они относятся
      setErrors(Object.keys(error.fields ?? {}).length > 0 ? error.fields : { form: error.message })
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container auth">
      <Link className="back-link" to="/">
        Вернуться на главную страницу
      </Link>
      <div className="auth__box">
        <h1 className="auth__title">Регистрация</h1>
        <form onSubmit={handleSubmit} noValidate>
          <Field label="Логин" name="username" value={form.username} onChange={handleChange} error={errors.username} autoComplete="username" className="auth-input" />
          <Field label="Имя" name="first_name" value={form.first_name} onChange={handleChange} error={errors.first_name} autoComplete="given-name" className="auth-input" />
          <Field label="Фамилия" name="last_name" value={form.last_name} onChange={handleChange} error={errors.last_name} autoComplete="family-name" className="auth-input" />
          <Field label="Почта (необязательно)" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" className="auth-input" />
          <Field label="Пароль" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="new-password" className="auth-input" />
          <p className="muted">Пароль: не короче 8 символов, не только цифры и не слишком простой.</p>
          {errors.form && (
            <p className="form-error" role="alert">
              {errors.form}
            </p>
          )}
          <button className="btn auth__btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создаем…' : 'Создать кабинет'}
          </button>
        </form>
        <Link className="auth__link" to="/login" state={location.state}>
          Уже есть личный кабинет
        </Link>
      </div>
    </div>
  )
}

export default RegisterPage
