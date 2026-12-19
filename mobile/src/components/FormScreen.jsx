import { useHeaderHeight } from 'expo-router/react-navigation'
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native'
import { colors } from '../theme.js'

// Экран с формой: клавиатура не закрывает поле и кнопку.
// keyboardShouldPersistTaps: нажатие на кнопку при открытой клавиатуре срабатывает сразу.
function FormScreen({ children }) {
  const headerHeight = useHeaderHeight()
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={headerHeight} style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14 },
})

export default FormScreen
