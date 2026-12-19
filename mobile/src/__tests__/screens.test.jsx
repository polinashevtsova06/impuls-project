import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { AuthContext } from '../context/AuthContext.js'
import { CartContext } from '../context/CartContext.js'

const mockRouter = { push: jest.fn(), replace: jest.fn(), navigate: jest.fn(), back: jest.fn() }

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  useLocalSearchParams: () => ({}),
  Redirect: () => null,
}))
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))
jest.mock('expo-router/react-navigation', () => ({ useHeaderHeight: () => 0 }))
jest.mock('../api.js', () => ({
  fetchServices: jest.fn(),
  fetchExercises: jest.fn(),
  fetchSessions: jest.fn(),
}))
jest.mock('../storage/cache.js', () => ({
  saveCache: jest.fn(),
  loadCache: jest.fn().mockResolvedValue(null),
}))

const api = require('../api.js')
const cache = require('../storage/cache.js')
const LoginScreen = require('../app/login.jsx').default
const RegisterScreen = require('../app/register.jsx').default
const CatalogScreen = require('../app/(tabs)/index.jsx').default
const CartScreen = require('../app/(tabs)/cart.jsx').default

const SERVICES = [{ id: 1, name: 'Тренажерный зал', slug: 'gym' }]
const EXERCISE = {
  id: 7,
  name: 'Жим штанги лёжа',
  service_name: 'Тренажерный зал',
  muscle_group_display: 'Грудь',
  difficulty_display: 'Средний',
  duration_min: 20,
  image: null,
}
const SESSION = {
  id: 5,
  service_name: 'Тренажерный зал',
  trainer_name: 'Тренер 1',
  difficulty_display: 'Начальный',
  starts_at: '2030-12-02T10:00:00+03:00',
  ends_at: '2030-12-02T12:30:00+03:00',
  places_left: 12,
  price: 600,
}

function withAuth(ui, auth = {}) {
  return <AuthContext.Provider value={{ user: null, login: jest.fn(), register: jest.fn(), ...auth }}>{ui}</AuthContext.Provider>
}

function withCart(ui, cart = {}) {
  const value = { ids: [], count: 0, has: () => false, addSession: jest.fn(), removeSession: jest.fn(), clearCart: jest.fn(), ...cart }
  return <CartContext.Provider value={value}>{ui}</CartContext.Provider>
}

beforeEach(() => {
  jest.clearAllMocks()
  api.fetchServices.mockResolvedValue(SERVICES)
  api.fetchExercises.mockResolvedValue({ count: 1, next: null, previous: null, results: [EXERCISE] })
  api.fetchSessions.mockResolvedValue([SESSION])
  cache.loadCache.mockResolvedValue(null)
})

describe('вход', () => {
  it('кнопка входа неактивна, пока поля пустые, и отправляет логин без пробелов', async () => {
    const login = jest.fn().mockResolvedValue(undefined)
    await render(withAuth(<LoginScreen />, { login }))

    await fireEvent.press(screen.getByTestId('login-submit'))
    expect(login).not.toHaveBeenCalled()

    await fireEvent.changeText(screen.getByTestId('login-username'), '  anna ')
    await fireEvent.changeText(screen.getByTestId('login-password'), 'good-pass-987')
    await fireEvent.press(screen.getByTestId('login-submit'))

    await waitFor(() => expect(login).toHaveBeenCalledWith('anna', 'good-pass-987'))
  })

  it('неверный пароль показывает понятное сообщение', async () => {
    const login = jest.fn().mockRejectedValue(Object.assign(new Error('x'), { status: 401 }))
    await render(withAuth(<LoginScreen />, { login }))
    await fireEvent.changeText(screen.getByTestId('login-username'), 'anna')
    await fireEvent.changeText(screen.getByTestId('login-password'), 'wrong')
    await fireEvent.press(screen.getByTestId('login-submit'))
    expect(await screen.findByText('Неверный логин или пароль.')).toBeTruthy()
  })
})

describe('регистрация', () => {
  it('проверяет поля до отправки и не обращается к серверу', async () => {
    const register = jest.fn()
    await render(withAuth(<RegisterScreen />, { register }))
    await fireEvent.changeText(screen.getByLabelText('Пароль'), '123')
    await fireEvent.press(screen.getByTestId('register-submit'))

    expect(await screen.findByText('Введите логин.')).toBeTruthy()
    expect(screen.getByText(/Пароль слишком короткий/)).toBeTruthy()
    expect(register).not.toHaveBeenCalled()
  })

  it('ошибки сервера показывает под своими полями', async () => {
    const register = jest.fn().mockRejectedValue(
      Object.assign(new Error('x'), { status: 400, fields: { username: 'Пользователь с таким именем уже существует.' } }),
    )
    await render(withAuth(<RegisterScreen />, { register }))
    await fireEvent.changeText(screen.getByLabelText('Логин'), 'anna')
    await fireEvent.changeText(screen.getByLabelText('Имя'), 'Анна')
    await fireEvent.changeText(screen.getByLabelText('Фамилия'), 'Смирнова')
    await fireEvent.changeText(screen.getByLabelText('Пароль'), 'good-pass-987')
    await fireEvent.press(screen.getByTestId('register-submit'))
    expect(await screen.findByText('Пользователь с таким именем уже существует.')).toBeTruthy()
  })
})

describe('каталог', () => {
  it('показывает упражнения с сервера', async () => {
    await render(<CatalogScreen />)
    expect(await screen.findByText('Жим штанги лёжа')).toBeTruthy()
    expect(api.fetchExercises).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }))
  })

  it('поиск с задержкой уходит в запрос', async () => {
    await render(<CatalogScreen />)
    await screen.findByText('Жим штанги лёжа')
    await fireEvent.changeText(screen.getByTestId('catalog-search'), 'жим')
    await waitFor(
      () => expect(api.fetchExercises).toHaveBeenCalledWith(expect.objectContaining({ search: 'жим', page: 1 })),
      { timeout: 2000 },
    )
  })

  it('при ошибке сервера показывает «Повторить», потом список', async () => {
    api.fetchExercises.mockRejectedValueOnce(Object.assign(new Error('Сервер недоступен'), { status: 500 }))
    await render(<CatalogScreen />)
    expect(await screen.findByText('Сервер недоступен')).toBeTruthy()

    await fireEvent.press(screen.getByRole('button', { name: 'Повторить' }))
    expect(await screen.findByText('Жим штанги лёжа')).toBeTruthy()
  })

  it('без соединения показывает сохраненный список и плашку', async () => {
    api.fetchExercises.mockRejectedValue(new Error('Сервер недоступен'))
    cache.loadCache.mockResolvedValue({ results: [EXERCISE], next: null })
    await render(<CatalogScreen />)
    expect(await screen.findByText('Жим штанги лёжа')).toBeTruthy()
    expect(screen.getByText(/Нет соединения/)).toBeTruthy()
  })
})

describe('стоимость', () => {
  it('считает итог по данным сервера и ведет на вход, если не вошли', async () => {
    await render(withCart(withAuth(<CartScreen />), { ids: [5], count: 1 }))
    expect(await screen.findByText('1 посещение · Тренер 1')).toBeTruthy()
    // цена видна в строке занятия и в итоге
    expect(screen.getAllByText('600\u00a0₽', { exact: false })).toHaveLength(2)

    await fireEvent.press(screen.getByTestId('cart-start'))
    expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/login', params: { next: '/checkout' } })
  })

  it('вошедший пользователь идет на подтверждение записи', async () => {
    await render(withCart(withAuth(<CartScreen />, { user: { id: 1 } }), { ids: [5], count: 1 }))
    await screen.findByText('1 посещение · Тренер 1')
    await fireEvent.press(screen.getByTestId('cart-start'))
    expect(mockRouter.push).toHaveBeenCalledWith('/checkout')
  })
})
