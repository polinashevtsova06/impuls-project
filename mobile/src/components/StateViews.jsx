import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'
import Button from './Button.jsx'

export function Loading({ text = 'Загружаем…' }) {
  return (
    <View style={styles.box}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>{text}</Text>
    </View>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Не удалось загрузить данные</Text>
      <Text style={styles.text}>{error.message}</Text>
      <Button title="Повторить" onPress={onRetry} />
    </View>
  )
}

export function EmptyState({ text, actionTitle, onAction }) {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>{text}</Text>
      {actionTitle ? <Button title={actionTitle} variant="secondary" onPress={onAction} /> : null}
    </View>
  )
}

export function OfflineBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>Нет соединения. Показаны сохраненные данные.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { padding: 24, gap: 12, alignItems: 'stretch', justifyContent: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: colors.text, textAlign: 'center' },
  text: { fontSize: 15, color: colors.muted, textAlign: 'center' },
  banner: { backgroundColor: colors.dark, paddingVertical: 8, paddingHorizontal: 16 },
  bannerText: { color: '#ffffff', fontSize: 14, textAlign: 'center' },
})
