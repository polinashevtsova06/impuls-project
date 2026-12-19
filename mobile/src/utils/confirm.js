import { Alert, Platform } from 'react-native'

/** Системный диалог подтверждения. Возвращает Promise<boolean>. */
export function confirmAction(title, message, confirmLabel = 'Да') {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n${message}`))
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Нет', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    )
  })
}
