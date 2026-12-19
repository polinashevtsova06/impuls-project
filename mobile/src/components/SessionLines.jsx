import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, TOUCH_SIZE } from '../theme.js'
import { formatDateTime, formatPrice, formatTime } from '../utils/format.js'

// Строки выбранных занятий: дата, услуга, «1 посещение», цена.
function SessionLines({ sessions, onRemove }) {
  return (
    <View style={styles.list}>
      {sessions.map((session) => (
        <View key={session.id} style={styles.line}>
          <View style={styles.info}>
            <Text style={styles.date}>
              {formatDateTime(session.starts_at)} - {formatTime(session.ends_at)}
            </Text>
            <Text style={styles.service}>{session.service_name}</Text>
            <Text style={styles.muted}>1 посещение · {session.trainer_name}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.price}>{formatPrice(session.price)}</Text>
            {onRemove ? (
              <Pressable accessibilityRole="button" onPress={() => onRemove(session.id)} style={styles.remove}>
                <Text style={styles.removeText}>Убрать</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  line: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  info: { flex: 1, gap: 2 },
  date: { fontSize: 15, color: colors.muted },
  service: { fontSize: 17, fontWeight: '600', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  right: { alignItems: 'flex-end', justifyContent: 'space-between' },
  price: { fontSize: 17, fontWeight: '700', color: colors.text },
  remove: { minHeight: TOUCH_SIZE - 4, minWidth: 72, alignItems: 'flex-end', justifyContent: 'center' },
  removeText: { fontSize: 15, color: colors.danger },
})

export default SessionLines
