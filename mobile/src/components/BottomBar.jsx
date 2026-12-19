import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '../theme.js'

// Нижняя панель с главным действием: достается большим пальцем и не уходит под жесты системы.
function BottomBar({ children }) {
  const insets = useSafeAreaInsets()
  return <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>{children}</View>
}

const styles = StyleSheet.create({
  bar: { padding: 12, gap: 8, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
})

export default BottomBar
