import AsyncStorage from '@react-native-async-storage/async-storage'

// Последний загруженный список: показывается, когда нет соединения с сервером.
const PREFIX = 'impuls.cache.'

export async function saveCache(key, value) {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // кеш необязателен
  }
}

export async function loadCache(key) {
  try {
    const saved = await AsyncStorage.getItem(PREFIX + key)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}
