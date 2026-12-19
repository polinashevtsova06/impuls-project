import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext.js'
import AuthProvider from '../context/AuthProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'
import { colors } from '../theme.js'

// Заставка держится, пока не выяснили, вошел ли пользователь
SplashScreen.preventAutoHideAsync()

function RootStack() {
  const { user, status } = useAuth()

  useEffect(() => {
    if (status === 'ready') {
      SplashScreen.hideAsync()
    }
  }, [status])

  if (status === 'checking') {
    return null
  }

  return (
    <Stack
      screenOptions={{
        headerBackTitle: 'Назад',
        headerStyle: { backgroundColor: colors.dark },
        headerTintColor: '#ffffff',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="exercise/[id]" options={{ title: 'Упражнение' }} />

      {/* Только для вошедших: без входа эти экраны недоступны */}
      <Stack.Protected guard={user !== null}>
        <Stack.Screen name="checkout" options={{ title: 'Подтверждение записи' }} />
        <Stack.Screen name="bookings/[id]" options={{ title: 'Запись' }} />
        <Stack.Screen name="profile-edit" options={{ title: 'Мои данные' }} />
      </Stack.Protected>

      {/* Модальные окна */}
      <Stack.Screen name="login" options={{ title: 'Личный кабинет', presentation: 'modal' }} />
      <Stack.Screen name="register" options={{ title: 'Регистрация', presentation: 'modal' }} />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="light" />
        <RootStack />
      </CartProvider>
    </AuthProvider>
  )
}
