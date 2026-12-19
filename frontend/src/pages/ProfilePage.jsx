import { useState } from 'react'
import { updateMe } from '../api.js'
import Field from '../components/Field.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function ProfilePage() {
  useDocumentTitle('Профиль')
  const { user, setUser, logout } = useAuth()
  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    const found = {}
    if (!form.first_name.trim()) found.first_name = 'Введите имя.'
    if (!form.last_name.trim()) found.last_name = 'Введите фамилию.'
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setIsSubmitting(true)
    try {
      setUser(await updateMe(form))
      setMessage('Профиль сохранен.')
    } catch (error) {
      setErrors(Object.keys(error.fields ?? {}).length > 0 ? error.fields : { form: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container">
      <h1 className="section-title section-title--left">Профиль</h1>
      <p className="muted">Логин: {user.username}</p>
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <Field label="Имя" name="first_name" value={form.first_name} onChange={handleChange} error={errors.first_name} />
        <Field label="Фамилия" name="last_name" value={form.last_name} onChange={handleChange} error={errors.last_name} />
        <Field label="Почта" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
        {errors.form && (
          <p className="form-error" role="alert">
            {errors.form}
          </p>
        )}
        {message && (
          <p className="form-success" role="status">
            {message}
          </p>
        )}
        <button className="btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Сохраняем…' : 'Сохранить'}
        </button>
      </form>
      <button type="button" className="btn btn--outline" onClick={logout}>
        Выйти
      </button>
    </div>
  )
}

export default ProfilePage
