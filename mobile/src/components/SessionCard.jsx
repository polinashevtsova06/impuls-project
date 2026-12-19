import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'
import { formatPrice, formatTime } from '../utils/format.js'
import Button from './Button.jsx'

function SessionCard({ session, inCart, onAdd, onRemove }) {
  const full = session.places_left <= 0
  return (
    <View style={[styles.card, inCart && styles.selected]}>
      <View style={styles.time}>
        <Text style={styles.start}>{formatTime(session.starts_at)}</Text>
        <Text style={styles.end}>{formatTime(session.ends_at)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.service}>{session.service_name}</Text>
        <Text style={styles.muted}>
          {session.trainer_name} · {session.difficulty_display}
        </Text>
        <Text style={styles.muted}>Мест: {session.places_left}</Text>
        <Text style={styles.price}>{formatPrice(session.price)}</Text>
      </View>
      <View style={styles.action}>
        {inCart ? (
          <Button title="Убрать" variant="secondary" onPress={() => onRemove(session.id)} />
        ) : (
          <Button title={full ? 'Нет мест' : 'Записаться'} disabled={full} onPress={() => onAdd(session.id)} />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: colors.primary },
  time: { minWidth: 56 },
  start: { fontSize: 22, fontWeight: '700', color: colors.text },
  end: { fontSize: 16, color: colors.muted },
  info: { flex: 1, minWidth: 140, gap: 2 },
  service: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  price: { fontSize: 15, fontWeight: '700', color: colors.text },
  action: { minWidth: 130 },
})

export default SessionCard
