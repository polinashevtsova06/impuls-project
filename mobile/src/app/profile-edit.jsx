import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { updateMe } from '../api.js'
import Button from '../components/Button.jsx'
import Field from '../components/Field.jsx'
import FormScreen from '../components/FormScreen.jsx'
import { useAuth } from '../context/AuthContext.js'
import { colors } from '../theme.js'

export default function ProfileEditScreen() {
  const router = useRouter()
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ first_name: user.first_name, last_name: user.last_name, email: user.email })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lastRef = useRef(null)
  const emailRef = useRef(null)

  const set = (name) => (value) => setForm((current) => ({ ...current, [name]: value }))

  async function submit() {
    setMessage('')
    const found = {}
    if (!form.first_name.trim()) found.first_name = 'Введите имя.'
    if (!form.last_name.trim()) found.last_name = 'Введите фамилию.'
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setSubmitting(true)
    try {
      setUser(await updateMe(form))
      setMessage('Данные сохранены.')
    } catch (caught) {
      setErrors(Object.keys(caught.fields ?? {}).length > 0 ? caught.fields : { form: caught.message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <FormScreen>
      <Text style={styles.muted}>Логин: {user.username}</Text>
      <Field label="Имя" value={form.first_name} onChangeText={set('first_name')} error={errors.first_name} autoCapitalize="words" autoComplete="given-name" returnKeyType="next" onSubmitEditing={() => lastRef.current?.focus()} submitBehavior="submit" />
      <Field ref={lastRef} label="Фамилия" value={form.last_name} onChangeText={set('last_name')} error={errors.last_name} autoCapitalize="words" autoComplete="family-name" returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} submitBehavior="submit" />
      <Field ref={emailRef} label="Почта" value={form.email} onChangeText={set('email')} error={errors.email} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" returnKeyType="done" onSubmitEditing={submit} />
      {errors.form ? <Text style={styles.error}>{errors.form}</Text> : null}
      {message ? <Text style={styles.success}>{message}</Text> : null}
      <Button title="Сохранить" onPress={submit} loading={submitting} />
      <Button title="Назад" variant="secondary" onPress={() => router.back()} />
    </FormScreen>
  )
}

const styles = StyleSheet.create({
  muted: { color: colors.muted, fontSize: 14 },
  error: { color: colors.danger, fontSize: 15 },
  success: { color: colors.success, fontSize: 15 },
})
