# Импульс: фитнес-клуб (Django + React + мобильное приложение)

```
backend/    Django + Django REST Framework + SimpleJWT + CORS
frontend/   React 19 + Vite + React Router (веб)
mobile/     React Native + Expo SDK 58 + Expo Router (мобильное приложение)
```

Тематика: услуги зала → «категории», упражнения → «товары каталога», занятия расписания → «позиции корзины»,
запись на занятия → «заказ». Оплата в клубе, поэтому онлайн-оплаты нет.

# Фитнес-клуб «Импульс»
Веб-приложение и мобильный клиент для автоматизации работы спортивного клуба (каталог упражнений, расписание, онлайн-запись).
Выполнила: Шевцова Полина Олеговна, группа ПИ-402.

## Запуск

Нужны Python 3.12+ и Node.js 22+.

**Терминал 1: бэкенд**

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 0.0.0.0:8000
```

(`0.0.0.0` нужен, чтобы к Django мог подключиться телефон; для одного только веба хватит просто `runserver`.)

**Терминал 2: веб-клиент** (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

**Терминал 3: мобильное приложение** (подробности и частые проблемы: `mobile/README.md`)

```bash
cd mobile
npm install
npx expo start        # QR-код для Expo Go на телефоне; клавиша w: открыть в браузере
```

Телефон и компьютер должны быть в одной сети Wi-Fi.

## Демо-пользователи (создает `seed_demo`)

| Роль | Логин | Пароль |
|---|---|---|
| Клиент | client | demo-client-123 |
| Менеджер | manager | demo-manager-123 |
| Тренер 1 | trainer1 | demo-trainer-123 |
| Тренер 2 | trainer2 | demo-trainer-123 |

## Проверки

```bash
cd backend  && python manage.py test                     # 68 тестов
cd frontend && npm run lint && npm test && npm run build # 20 тестов
cd mobile   && npm run lint && npm test                  # 29 тестов
cd mobile   && npx expo export --platform android        # проверка сборки (также ios, web)
```

## API (префикс `/api`)

| Метод и адрес | Назначение | Доступ |
|---|---|---|
| `GET /catalog/services/` | услуги | все |
| `GET /catalog/exercises/?search&service&muscle&difficulty&ordering&page` | каталог, по 8 на странице | все |
| `GET /catalog/exercises/{id}/` | упражнение | все |
| `POST /catalog/consult/` | заявка на консультацию | все |
| `GET /schedule/sessions/?service&trainer&difficulty&month&ids` | занятия | все |
| `GET /schedule/sessions/months/` | месяцы с занятиями | все |
| `GET /schedule/trainers/` | тренеры | все |
| `POST /auth/register/`, `POST /auth/token/`, `POST /auth/token/refresh/` | регистрация, вход, обновление токена | все |
| `GET, PATCH /auth/me/` | профиль и роли | вошедшие |
| `GET, POST /bookings/`, `GET /bookings/{id}/`, `POST /bookings/{id}/cancel/` | записи (только свои, чужие: 404) | вошедшие |

Клиент при записи отправляет только `session_ids`: цены, суммы, статусы и места считает сервер
(`create_booking`: одна транзакция, места занимаются условным `UPDATE`).

## Настройки для клиентов

- Веб (Vite): запросы `/api` и `/media` проксируются на Django, CORS в разработке не мешает.
- Мобильное приложение: `ALLOWED_HOSTS = ["*"]` только при `DEBUG` (на сервере задайте `DJANGO_DEBUG=0` и свои хосты);
  CORS разрешен для `localhost:5173` и `localhost:8081` (мобильное приложение в браузере).
  Телефону CORS не нужен: он не браузер.
- Секретный ключ: переменная окружения `DJANGO_SECRET_KEY`.

## Что не сделано

- APK для Android не собирался (нужен аккаунт Expo); команды в `mobile/README.md`.
- Кабинеты тренера и менеджера, отчеты М4 в React и мобильном приложении отсутствуют.
- Серверные страницы на шаблонах Django остались рабочими параллельно с клиентами.
