import { StyleSheet, Text } from 'react-native'
import { colors } from '../theme.js'

const BACKGROUNDS = { new: colors.primary, done: '#3d9a50', cancelled: '#8a8a8a' }

function BookingStatus({ status, label }) {
  return (
    <Text style={[styles.badge, { backgroundColor: BACKGROUNDS[status] ?? colors.primary }, status !== 'new' && styles.light]}>
      {label}
    </Text>
  )
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, overflow: 'hidden', fontSize: 13, color: colors.text },
  light: { color: '#ffffff' },
})

export default BookingStatus
