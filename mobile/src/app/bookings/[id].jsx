import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { cancelBooking, fetchBooking } from '../../api.js'
import BookingStatus from '../../components/BookingStatus.jsx'
import BottomBar from '../../components/BottomBar.jsx'
import Button from '../../components/Button.jsx'
import { ErrorState, Loading } from '../../components/StateViews.jsx'
import { PHONE } from '../../config.js'
import { useFetch } from '../../hooks/useFetch.js'
import { colors } from '../../theme.js'
import { confirmAction } from '../../utils/confirm.js'
import { formatDateTime, formatPrice, formatTime } from '../../utils/format.js'

export default function BookingScreen() {
  const { id } = useLocalSearchParams()
  const { data, error, isLoading, reload } = useFetch(() => fetchBooking(id), String(id))
  const [updated, setUpdated] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState(null)

  // после отмены показываем свежий ответ сервера
  const booking = updated && data && updated.id === data.id ? updated : data

  async function cancel() {
    const ok = await confirmAction('Отменить запись?', 'Места на занятиях освободятся.', 'Отменить запись')
    if (!ok) {
      return
    }
    setCancelling(true)
    setCancelError(null)
    try {
      setUpdated(await cancelBooking(id))
    } catch (caught) {
      setCancelError(caught.message)
    } finally {
      setCancelling(false)
    }
  }

  if (error) {
    return <ErrorState error={error.status === 404 ? new Error('Такой записи нет.') : error} onRetry={reload} />
  }
  if (isLoading) {
    return <Loading />
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <View style={styles.head}>
          <Text style={styles.title}>Запись №{booking.id}</Text>
          <BookingStatus status={booking.status} label={booking.status_display} />
        </View>
        <Text style={styles.muted}>Создана {formatDateTime(booking.created_at)}</Text>
        {booking.items.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.itemInfo}>
              <Text style={styles.muted}>
                {formatDateTime(item.session.starts_at)} - {formatTime(item.session.ends_at)}
              </Text>
              <Text style={styles.service}>{item.session.service_name}</Text>
              <Text style={styles.muted}>{item.session.trainer_name}</Text>
            </View>
            <View style={styles.itemRight}>
              <Text style={styles.price}>{formatPrice(item.price)}</Text>
              <BookingStatus status={item.status} label={item.status_display} />
            </View>
          </View>
        ))}
        <Text style={styles.total}>Итого: {formatPrice(booking.total)}</Text>
        {cancelError ? <Text style={styles.error}>{cancelError}</Text> : null}
        {!booking.can_cancel ? <Text style={styles.muted}>Отмена или перенос посещения: {PHONE}.</Text> : null}
      </ScrollView>
      {booking.can_cancel ? (
        <BottomBar>
          <Button title="Отменить запись" variant="danger" onPress={cancel} loading={cancelling} testID="booking-cancel" />
        </BottomBar>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  item: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 12, backgroundColor: colors.card },
  itemInfo: { flex: 1, gap: 2 },
  itemRight: { alignItems: 'flex-end', gap: 6 },
  service: { fontSize: 16, fontWeight: '600', color: colors.text },
  price: { fontSize: 16, fontWeight: '700', color: colors.text },
  total: { textAlign: 'right', fontSize: 20, fontWeight: '700', color: colors.text },
  error: { fontSize: 15, color: colors.danger },
})
