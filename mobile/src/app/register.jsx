import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { useLeaveWhenLoggedIn } from '../hooks/useLeaveWhenLoggedIn.js'
import { colors } from '../theme.js'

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

export default function RegisterScreen() {
  const router = useRouter()
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', first_name: '', last_name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const firstRef = useRef(null)
  const lastRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)
  const next = useLeaveWhenLoggedIn()

  const set = (name) => (value) => setForm((current) => ({ ...current, [name]: value }))

  async function submit() {
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setSubmitting(true)
    try {
      await register({ ...form, username: form.username.trim() })
    } catch (caught) {
      // ошибки сервера (формат DRF) показываем под теми полями, к которым они относятся
      setErrors(Object.keys(caught.fields ?? {}).length > 0 ? caught.fields : { form: caught.message })
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Field label="Логин" value={form.username} onChangeText={set('username')} error={errors.username} autoCapitalize="none" autoCorrect={false} keyboardType="ascii-capable" autoComplete="username" returnKeyType="next" onSubmitEditing={() => firstRef.current?.focus()} submitBehavior="submit" />
      <Field ref={firstRef} label="Имя" value={form.first_name} onChangeText={set('first_name')} error={errors.first_name} autoCapitalize="words" autoComplete="given-name" returnKeyType="next" onSubmitEditing={() => lastRef.current?.focus()} submitBehavior="submit" />
      <Field ref={lastRef} label="Фамилия" value={form.last_name} onChangeText={set('last_name')} error={errors.last_name} autoCapitalize="words" autoComplete="family-name" returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} submitBehavior="submit" />
      <Field ref={emailRef} label="Почта (необязательно)" value={form.email} onChangeText={set('email')} error={errors.email} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} submitBehavior="submit" />
      <Field ref={passwordRef} label="Пароль" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry autoCapitalize="none" keyboardType="ascii-capable" autoComplete="new-password" returnKeyType="go" onSubmitEditing={submit} />
      <Text style={styles.hint}>Пароль: не короче 8 символов, не только цифры и не слишком простой.</Text>
      {errors.form ? <Text style={styles.error}>{errors.form}</Text> : null}
      <Button title="Создать кабинет" onPress={submit} loading={submitting} testID="register-submit" />
      <Button
        title="Уже есть кабинет? Войти"
        variant="secondary"
        onPress={() => router.replace({ pathname: '/login', params: next ? { next } : {} })}
      />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  hint: { color: colors.muted, fontSize: 13 },
  error: { color: colors.danger, fontSize: 15 },
})
