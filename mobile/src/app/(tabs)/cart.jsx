import { useRouter } from 'expo-router'
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import BottomBar from '../../components/BottomBar.jsx'
import Button from '../../components/Button.jsx'
import CartHints from '../../components/CartHints.jsx'
import SessionLines from '../../components/SessionLines.jsx'
import { EmptyState, ErrorState, Loading } from '../../components/StateViews.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { useCart } from '../../context/CartContext.js'
import { useCartSessions } from '../../hooks/useCartSessions.js'
import { colors, TOUCH_SIZE } from '../../theme.js'
import { formatPrice } from '../../utils/format.js'
import { PHONE } from '../../config.js'

export default function CartScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const { removeSession } = useCart()
  const { sessions, missingIds, isLoading, isRefreshing, error, reload } = useCartSessions()
  const total = sessions.reduce((sum, session) => sum + session.price, 0)

  function start() {
    if (user) {
      router.push('/checkout')
    } else {
      router.push({ pathname: '/login', params: { next: '/checkout' } })
    }
  }

  if (error) {
    return <ErrorState error={error} onRetry={reload} />
  }
  if (isLoading) {
    return <Loading text="Считаем стоимость…" />
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={reload} tintColor={colors.primary} />}
      >
        <Text style={styles.notice}>
          Оплата услуг осуществляется в клубе перед посещением. Для отмены или переноса звоните: {PHONE}.
        </Text>
        <CartHints sessions={sessions} missingIds={missingIds} onDropMissing={() => missingIds.forEach(removeSession)} />
        {sessions.length === 0 ? (
          <EmptyState
            text="Вы пока ничего не выбрали."
            actionTitle="Перейти к расписанию"
            onAction={() => router.navigate('/schedule')}
          />
        ) : (
          <SessionLines sessions={sessions} onRemove={removeSession} />
        )}
      </ScrollView>
      {sessions.length > 0 ? (
        <BottomBar>
          <View style={styles.total}>
            <Text style={styles.totalLabel}>Итого</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>
          <Button title={user ? 'Начать тренироваться!' : 'Войти и начать тренироваться'} onPress={start} testID="cart-start" />
        </BottomBar>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, flexGrow: 1 },
  notice: { padding: 12, borderRadius: 12, borderWidth: 2, borderColor: colors.primary, color: colors.text, fontSize: 14 },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: TOUCH_SIZE - 12 },
  totalLabel: { fontSize: 16, color: colors.muted },
  totalValue: { fontSize: 22, fontWeight: '700', color: colors.text },
})
