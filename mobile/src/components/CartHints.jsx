import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'
import { formatDateTime } from '../utils/format.js'
import { findOverlaps } from '../utils/schedule.js'
import Button from './Button.jsx'

// Подсказки по правилам записи: показываем до отправки на сервер (сервер проверяет все равно).
function CartHints({ sessions, missingIds, onDropMissing }) {
  const overlaps = findOverlaps(sessions)
  const fewPlaces = sessions.filter((session) => session.places_left <= 3)
  return (
    <View style={styles.box}>
      {missingIds.length > 0 ? (
        <View style={[styles.hint, styles.warning]}>
          <Text style={styles.text}>Некоторые занятия уже недоступны: прошли, скрыты или заполнены.</Text>
          <Button title="Убрать недоступные" variant="secondary" onPress={onDropMissing} />
        </View>
      ) : null}
      {overlaps.map(([a, b]) => (
        <View key={`${a.id}-${b.id}`} style={styles.hint}>
          <Text style={styles.text}>
            Занятия {formatDateTime(a.starts_at)} и {formatDateTime(b.starts_at)} пересекаются по времени.
          </Text>
        </View>
      ))}
      {fewPlaces.map((session) => (
        <View key={session.id} style={styles.hint}>
          <Text style={styles.text}>
            На занятие {formatDateTime(session.starts_at)} осталось мест: {session.places_left}.
          </Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  hint: { padding: 12, gap: 8, borderRadius: 10, backgroundColor: colors.card, borderLeftWidth: 4, borderLeftColor: colors.primary },
  warning: { borderLeftColor: colors.danger },
  text: { fontSize: 14, color: colors.text },
})

export default CartHints
