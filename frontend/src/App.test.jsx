import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { mockApi, renderApp } from './test/helpers.jsx'

const SERVICES = [
  { id: 1, name: 'Тренажерный зал', slug: 'gym', description: '', image: null },
  { id: 2, name: 'Бассейн', slug: 'pool', description: '', image: null },
]

const EXERCISE = {
  id: 7,
  name: 'Жим штанги лёжа',
  slug: 'press',
  service_name: 'Тренажерный зал',
  service_slug: 'gym',
  muscle_group: 'chest',
  muscle_group_display: 'Грудь',
  difficulty: 'intermediate',
  difficulty_display: 'Средний',
  duration_min: 20,
  description: 'Базовое упражнение.',
  image: null,
}

const SESSION = {
  id: 5,
  service: 1,
  service_name: 'Тренажерный зал',
  service_slug: 'gym',
  trainer: 1,
  trainer_name: 'Тренер 1',
  difficulty: 'beginner',
  difficulty_display: 'Начальный',
  starts_at: '2030-12-02T10:00:00+03:00',
  ends_at: '2030-12-02T12:30:00+03:00',
  capacity: 20,
  places_left: 12,
  price: 600,
}

const catalogRoutes = [
  [/GET \/api\/catalog\/services\//, { body: SERVICES }],
  [/GET \/api\/catalog\/exercises\/7\//, { body: EXERCISE }],
  [/GET \/api\/catalog\/exercises\/\?/, { body: { count: 1, next: null, previous: null, results: [EXERCISE] } }],
]

const scheduleRoutes = [
  ...catalogRoutes,
  [/GET \/api\/schedule\/trainers\//, { body: [{ id: 1, name: 'Тренер 1' }] }],
  [/GET \/api\/schedule\/sessions\/months\//, { body: [{ value: '2030-12', label: 'Декабрь', year: 2030 }] }],
  [/GET \/api\/schedule\/sessions\/\?/, { body: [SESSION] }],
]

describe('каталог', () => {
  it('показывает упражнения и ссылку на страницу упражнения', async () => {
    mockApi(catalogRoutes)
    renderApp('/exercises')
    const link = await screen.findByRole('link', { name: 'Жим штанги лёжа' })
    expect(link).toHaveAttribute('href', '/exercises/7')
    expect(screen.getByText('Найдено упражнений: 1')).toBeInTheDocument()
  })

  it('поиск с задержкой попадает в запрос к API', async () => {
    const { calls } = mockApi(catalogRoutes)
    renderApp('/exercises')
    await screen.findByRole('link', { name: 'Жим штанги лёжа' })

    await userEvent.type(screen.getByLabelText('Поиск упражнения'), 'жим')

    await waitFor(() => expect(calls.some((call) => call.url.includes('search=%D0%B6%D0%B8%D0%BC'))).toBe(true), { timeout: 2000 })
    // пока набираем, лишних запросов с обрывками слова не было
    expect(calls.some((call) => call.url.includes('search=%D0%B6%D0%B8&'))).toBe(false)
  })

  it('несуществующая страница каталога не ломает экран', async () => {
    mockApi([
      [/GET \/api\/catalog\/services\//, { body: SERVICES }],
      [/GET \/api\/catalog\/exercises\/\?/, { status: 404, body: { detail: 'Неправильная страница' } }],
    ])
    renderApp('/exercises?page=99')
    expect(await screen.findByText(/Такой страницы нет/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'На первую страницу' })).toBeInTheDocument()
  })

  it('страница упражнения показывает данные и запоминает просмотр', async () => {
    mockApi(catalogRoutes)
    renderApp('/exercises/7')
    expect(await screen.findByRole('heading', { name: 'Жим штанги лёжа' })).toBeInTheDocument()
    await waitFor(() => expect(JSON.parse(localStorage.getItem('impuls-viewed'))).toEqual([{ id: 7, name: 'Жим штанги лёжа' }]))
  })

  it('для неизвестного упражнения показывает сообщение «не найдено»', async () => {
    mockApi([[/GET \/api\/catalog\/exercises\/999\//, { status: 404, body: { detail: 'Не найдено.' } }]])
    renderApp('/exercises/999')
    expect(await screen.findByRole('heading', { name: 'Упражнение не найдено' })).toBeInTheDocument()
  })
})

describe('расписание и корзина', () => {
  it('«Записаться» кладет занятие в корзину и сохраняет в localStorage', async () => {
    mockApi(scheduleRoutes)
    renderApp('/schedule')
    await userEvent.click(await screen.findByRole('button', { name: 'Записаться' }))

    expect(screen.getByRole('link', { name: 'Узнать стоимость (1)' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('impuls-cart'))).toEqual([5])
    expect(screen.getByRole('button', { name: 'Выбрано: убрать' })).toBeInTheDocument()
  })

  it('страница стоимости считает сумму по данным сервера', async () => {
    localStorage.setItem('impuls-cart', JSON.stringify([5]))
    mockApi(scheduleRoutes)
    renderApp('/cart')
    expect(await screen.findByText(/Итого:/)).toHaveTextContent('600')
    expect(screen.getByText('1 посещение')).toBeInTheDocument()
  })

  it('недоступное занятие в корзине предлагают убрать', async () => {
    localStorage.setItem('impuls-cart', JSON.stringify([5, 404]))
    mockApi([...scheduleRoutes])
    renderApp('/cart')
    expect(await screen.findByText(/уже недоступны/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Убрать недоступные' }))
    await waitFor(() => expect(JSON.parse(localStorage.getItem('impuls-cart'))).toEqual([5]))
  })

  it('запись отправляет только номера занятий и ведет на страницу записи', async () => {
    localStorage.setItem('impuls-cart', JSON.stringify([5]))
    localStorage.setItem('impuls-access', 'a')
    localStorage.setItem('impuls-refresh', 'r')
    const booking = {
      id: 3, status: 'new', status_display: 'Ждем вас', created_at: '2030-11-01T10:00:00+03:00',
      total: 600, can_cancel: true, items: [{ id: 1, session: SESSION, price: 600, status: 'new', status_display: 'Ждем вас' }],
    }
    const { calls } = mockApi([
      ...scheduleRoutes,
      [/GET \/api\/auth\/me\//, { body: { id: 1, username: 'anna', email: '', first_name: 'Анна', last_name: 'С', is_manager: false, is_trainer: false } }],
      [/POST \/api\/bookings\/$/, { status: 201, body: booking }],
      [/GET \/api\/bookings\/3\//, { body: booking }],
    ])
    renderApp('/checkout')
    await userEvent.click(await screen.findByRole('button', { name: 'Подтвердить запись' }))

    expect(await screen.findByRole('heading', { name: 'Запись №3' })).toBeInTheDocument()
    const post = calls.find((call) => call.method === 'POST')
    expect(JSON.parse(post.init.body)).toEqual({ session_ids: [5] })
    expect(JSON.parse(localStorage.getItem('impuls-cart'))).toEqual([])
  })

  it('ошибка записи показывается, корзина не очищается', async () => {
    localStorage.setItem('impuls-cart', JSON.stringify([5]))
    localStorage.setItem('impuls-access', 'a')
    mockApi([
      ...scheduleRoutes,
      [/GET \/api\/auth\/me\//, { body: { id: 1, username: 'anna', email: '', first_name: 'А', last_name: 'С', is_manager: false, is_trainer: false } }],
      [/POST \/api\/bookings\/$/, { status: 400, body: { detail: 'На занятие не осталось мест.' } }],
    ])
    renderApp('/checkout')
    await userEvent.click(await screen.findByRole('button', { name: 'Подтвердить запись' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('На занятие не осталось мест.')
    expect(JSON.parse(localStorage.getItem('impuls-cart'))).toEqual([5])
  })
})

describe('вход и формы', () => {
  it('защищенная страница без входа ведет на страницу входа', async () => {
    mockApi([])
    renderApp('/bookings')
    expect(await screen.findByRole('heading', { name: 'Личный кабинет' })).toBeInTheDocument()
  })

  it('регистрация проверяет поля до отправки', async () => {
    const { calls } = mockApi([])
    renderApp('/register')
    await userEvent.type(screen.getByLabelText('Пароль'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Создать кабинет' }))

    expect(screen.getByText('Введите логин.')).toBeInTheDocument()
    expect(screen.getByText(/Пароль слишком короткий/)).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  it('ошибки сервера показываются под своими полями', async () => {
    mockApi([[/POST \/api\/auth\/register\//, { status: 400, body: { username: ['Пользователь с таким именем уже существует.'] } }]])
    renderApp('/register')
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Логин'), 'anna')
    await user.type(screen.getByLabelText('Имя'), 'Анна')
    await user.type(screen.getByLabelText('Фамилия'), 'Смирнова')
    await user.type(screen.getByLabelText('Пароль'), 'good-pass-987')
    await user.click(screen.getByRole('button', { name: 'Создать кабинет' }))

    const field = screen.getByLabelText('Логин')
    await waitFor(() => expect(field).toHaveAttribute('aria-invalid', 'true'))
    expect(screen.getByText('Пользователь с таким именем уже существует.')).toBeInTheDocument()
  })

  it('успешный вход открывает «Мои записи»', async () => {
    mockApi([
      [/POST \/api\/auth\/token\//, { body: { access: 'a', refresh: 'r' } }],
      [/GET \/api\/auth\/me\//, { body: { id: 1, username: 'anna', email: '', first_name: 'Анна', last_name: 'С', is_manager: false, is_trainer: false } }],
      [/GET \/api\/bookings\//, { body: [] }],
    ])
    renderApp('/login')
    const user = userEvent.setup()
    await user.type(screen.getByLabelText('Логин'), 'anna')
    await user.type(screen.getByLabelText('Пароль'), 'good-pass-987')
    await user.click(screen.getByRole('button', { name: 'Начать тренировки!' }))
    expect(await screen.findByRole('heading', { name: 'Мои записи' })).toBeInTheDocument()
    expect(localStorage.getItem('impuls-access')).toBe('a')
  })

  it('форма консультации отправляет заявку и показывает подтверждение', async () => {
    const { calls } = mockApi([
      ...catalogRoutes,
      [/POST \/api\/catalog\/consult\//, { status: 201, body: { id: 1 } }],
    ])
    renderApp('/')
    const user = userEvent.setup()
    const form = (await screen.findByRole('heading', { name: 'Начни занятия спортом прямо сейчас!' })).closest('section')
    await user.type(within(form).getByLabelText('Фамилия'), 'Смирнова')
    await user.type(within(form).getByLabelText('Имя'), 'Анна')
    await user.type(within(form).getByLabelText('Ник в телеграме (@)'), 'impuls_club')
    await user.click(within(form).getByRole('button', { name: /Связаться/ }))

    expect(await within(form).findByRole('status')).toHaveTextContent('Спасибо')
    const post = calls.find((call) => call.method === 'POST')
    expect(JSON.parse(post.init.body)).toMatchObject({ telegram: 'impuls_club', service: 1 })
  })
})

describe('прочее', () => {
  it('неизвестный адрес показывает страницу 404', async () => {
    mockApi([])
    renderApp('/nothing-here')
    expect(await screen.findByRole('heading', { name: 'Страница не найдена' })).toBeInTheDocument()
  })
})
