import { Redirect, useRouter } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { createBooking } from '../api.js'
import BottomBar from '../components/BottomBar.jsx'
import Button from '../components/Button.jsx'
import CartHints from '../components/CartHints.jsx'
import SessionLines from '../components/SessionLines.jsx'
import { ErrorState, Loading } from '../components/StateViews.jsx'
import { useCart } from '../context/CartContext.js'
import { useCartSessions } from '../hooks/useCartSessions.js'
import { colors } from '../theme.js'
import { formatPrice } from '../utils/format.js'

export default function CheckoutScreen() {
  const router = useRouter()
  const { count, clearCart, removeSession } = useCart()
  const { sessions, missingIds, isLoading, error, reload } = useCartSessions()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [placedId, setPlacedId] = useState(null)

  // после успеха уходим на запись; пустую корзину проверяем позже, чтобы не мешать этому переходу
  if (placedId !== null) {
    return <Redirect href={`/bookings/${placedId}`} />
  }
  if (count === 0) {
    return <Redirect href="/cart" />
  }
  if (error) {
    return <ErrorState error={error} onRetry={reload} />
  }
  if (isLoading) {
    return <Loading />
  }

  const total = sessions.reduce((sum, session) => sum + session.price, 0)
  const canSubmit = sessions.length > 0 && missingIds.length === 0

  async function confirm() {
    setSubmitting(true)
    setSubmitError(null)
    try {
      // отправляем только номера занятий: цены, суммы и места сервер считает сам
      const booking = await createBooking(sessions.map((session) => session.id))
      setPlacedId(booking.id)
      clearCart()
    } catch (caught) {
      setSubmitError(caught.message)
      setSubmitting(false)
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <CartHints sessions={sessions} missingIds={missingIds} onDropMissing={() => missingIds.forEach(removeSession)} />
        <SessionLines sessions={sessions} />
        <Text style={styles.muted}>Оплата в клубе перед посещением.</Text>
        {submitError ? <Text style={styles.error}>{submitError}</Text> : null}
      </ScrollView>
      <BottomBar>
        <View style={styles.total}>
          <Text style={styles.muted}>Итого</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <Button title="Подтвердить запись" onPress={confirm} loading={submitting} disabled={!canSubmit} testID="checkout-confirm" />
        <Button title="Вернуться к выбору" variant="secondary" onPress={() => router.back()} />
      </BottomBar>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  muted: { fontSize: 14, color: colors.muted },
  error: { fontSize: 15, color: colors.danger },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalValue: { fontSize: 22, fontWeight: '700', color: colors.text },
})
