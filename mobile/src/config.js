import Constants from 'expo-constants'

// Адрес Django. Приоритет:
// 1) EXPO_PUBLIC_API_URL из файла .env.local (например, http://192.168.1.10:8000);
// 2) тот же IP, с которого телефон загрузил JS-код (компьютер с Metro), порт 8000;
// 3) 127.0.0.1: браузер на этом же компьютере или эмулятор с adb reverse.
function guessApiUrl() {
  const hostUri = Constants.expoConfig?.hostUri // например, "192.168.1.10:8081"
  if (!hostUri) {
    return 'http://127.0.0.1:8000'
  }
  const host = hostUri.split(':')[0]
  return `http://${host}:8000`
}

export const API_URL = process.env.EXPO_PUBLIC_API_URL || guessApiUrl()
export const PHONE = '+7 (777) 777-77-77'
