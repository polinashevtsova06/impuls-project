import { useRouter } from 'expo-router'
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { fetchBookings } from '../../api.js'
import BookingStatus from '../../components/BookingStatus.jsx'
import Button from '../../components/Button.jsx'
import { EmptyState, ErrorState, Loading } from '../../components/StateViews.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { useFetch } from '../../hooks/useFetch.js'
import { colors } from '../../theme.js'
import { formatDateTime, formatPrice } from '../../utils/format.js'

function GuestView() {
  const router = useRouter()
  return (
    <View style={styles.guest}>
      <Text style={styles.title}>Личный кабинет</Text>
      <Text style={styles.muted}>Войдите, чтобы записываться на занятия и видеть свои записи.</Text>
      <Button title="Войти" onPress={() => router.push('/login')} testID="profile-login" />
      <Button title="Регистрация" variant="secondary" onPress={() => router.push('/register')} />
    </View>
  )
}

function BookingsView() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const { data, error, isLoading, isRefreshing, reload } = useFetch(fetchBookings, user.id)

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>{user.first_name || user.username}</Text>
      <Text style={styles.muted}>Логин: {user.username}</Text>
      <Button title="Изменить данные" variant="secondary" onPress={() => router.push('/profile-edit')} />
      <Button title="Выйти" variant="secondary" onPress={logout} testID="profile-logout" />
      <Text style={styles.section}>Мои записи</Text>
    </View>
  )

  if (error) {
    return (
      <View style={styles.flex}>
        {header}
        <ErrorState error={error} onRetry={reload} />
      </View>
    )
  }
  if (isLoading) {
    return (
      <View style={styles.flex}>
        {header}
        <Loading text="Загружаем записи…" />
      </View>
    )
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={header}
      contentContainerStyle={styles.list}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={reload} tintColor={colors.primary} />}
      ListEmptyComponent={<EmptyState text="Записей пока нет." actionTitle="Выбрать занятие" onAction={() => router.navigate('/schedule')} />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/bookings/${item.id}`)}
          style={({ pressed }) => [styles.booking, pressed && styles.pressed]}
        >
          <View style={styles.bookingRow}>
            <Text style={styles.bookingTitle}>Запись №{item.id}</Text>
            <BookingStatus status={item.status} label={item.status_display} />
          </View>
          <Text style={styles.muted}>
            {formatDateTime(item.created_at)} · занятий: {item.items.length} · {formatPrice(item.total)}
          </Text>
        </Pressable>
      )}
    />
  )
}

export default function ProfileScreen() {
  const { user } = useAuth()
  return user ? <BookingsView /> : <GuestView />
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  guest: { flex: 1, padding: 24, gap: 12, justifyContent: 'center', backgroundColor: colors.background },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  header: { gap: 10, paddingBottom: 8 },
  section: { marginTop: 8, fontSize: 18, fontWeight: '700', color: colors.text },
  list: { padding: 16, gap: 10, flexGrow: 1, backgroundColor: colors.background },
  booking: { padding: 12, gap: 6, borderRadius: 12, backgroundColor: colors.card },
  pressed: { opacity: 0.85 },
  bookingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  bookingTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
})
