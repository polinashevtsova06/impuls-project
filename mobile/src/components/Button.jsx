import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { colors, TOUCH_SIZE } from '../theme.js'

// Кнопка: высота не меньше 48, индикатор загрузки, отклик на нажатие.
function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, testID }) {
  const inactive = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      testID={testID}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[variant], inactive && styles.inactive, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <Text style={[styles.text, variant === 'danger' && styles.textDanger]}>{title}</Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH_SIZE,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.card, borderColor: colors.border },
  danger: { backgroundColor: colors.card, borderColor: colors.danger },
  inactive: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  text: { fontSize: 17, fontWeight: '600', color: colors.text, textAlign: 'center' },
  textDanger: { color: colors.danger },
})

export default Button
