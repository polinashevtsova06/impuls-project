import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

// Токены лежат в защищенном хранилище ОС: Keychain на iOS, Keystore на Android.
// В браузере SecureStore недоступен, там используется localStorage (только для разработки).
// Хранилище асинхронное, поэтому копия токенов держится в памяти: api.js читает ее без await.
const ACCESS_KEY = 'impuls.access'
const REFRESH_KEY = 'impuls.refresh'
const isWeb = Platform.OS === 'web'

let access = null
let refresh = null

async function read(key) {
  return isWeb ? window.localStorage.getItem(key) : SecureStore.getItemAsync(key)
}

async function write(key, value) {
  if (isWeb) {
    window.localStorage.setItem(key, value)
  } else {
    await SecureStore.setItemAsync(key, value)
  }
}

async function remove(key) {
  if (isWeb) {
    window.localStorage.removeItem(key)
  } else {
    await SecureStore.deleteItemAsync(key)
  }
}

export async function loadTokens() {
  access = await read(ACCESS_KEY)
  refresh = await read(REFRESH_KEY)
  return access !== null
}

export function getAccessToken() {
  return access
}

export function getRefreshToken() {
  return refresh
}

export async function saveTokens(tokens) {
  if (tokens.access) {
    access = tokens.access
    await write(ACCESS_KEY, tokens.access)
  }
  if (tokens.refresh) {
    refresh = tokens.refresh
    await write(REFRESH_KEY, tokens.refresh)
  }
}

export async function clearTokens() {
  access = null
  refresh = null
  await remove(ACCESS_KEY)
  await remove(REFRESH_KEY)
}
