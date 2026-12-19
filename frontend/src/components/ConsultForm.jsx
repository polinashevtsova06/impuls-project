import { useState } from 'react'
import { sendConsultation } from '../api.js'
import Field from './Field.jsx'

const TELEGRAM_RE = /^@?[A-Za-z0-9_]{5,32}$/

const initialForm = { last_name: '', first_name: '', telegram: '', service: '' }

// та же проверка, что на сервере (Django): правила не должны расходиться
function validate(form) {
  const errors = {}
  if (!form.last_name.trim()) {
    errors.last_name = 'Введите фамилию.'
  }
  if (!form.first_name.trim()) {
    errors.first_name = 'Введите имя.'
  }
  if (!TELEGRAM_RE.test(form.telegram.trim())) {
    errors.telegram = 'Ник латиницей: от 5 до 32 символов, цифры и «_», например @impuls_club.'
  }
  return errors
}

function ConsultForm({ title, services }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState('')

  const service = form.service || String(services[0]?.id ?? '')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setIsSubmitting(true)
    try {
      await sendConsultation({ ...form, service: Number(service) })
      setForm(initialForm)
      setMessage('Спасибо! Мы получили заявку и скоро свяжемся с вами в Telegram.')
    } catch (error) {
      setErrors(
        Object.keys(error.fields ?? {}).length > 0
          ? error.fields
          : { form: error.message },
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="consult">
      <h2 className="section-title">{title}</h2>
      <form className="consult__form" onSubmit={handleSubmit} noValidate>
        <Field label="Фамилия" name="last_name" value={form.last_name} onChange={handleChange} error={errors.last_name} maxLength={100} autoComplete="family-name" />
        <Field label="Имя" name="first_name" value={form.first_name} onChange={handleChange} error={errors.first_name} maxLength={100} autoComplete="given-name" />
        <Field label="Ник в телеграме (@)" name="telegram" value={form.telegram} onChange={handleChange} error={errors.telegram} maxLength={33} placeholder="@impuls_club" />
        <Field label="Услуга" name="service" as="select" value={service} onChange={handleChange} error={errors.service}>
          {services.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Field>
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
        <button className="btn btn--wide" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Отправляем…' : 'Связаться с нами для консультации'}
        </button>
      </form>
    </section>
  )
}

export default ConsultForm
