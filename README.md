# Фитнес-клуб «Импульс» (веб-приложение и мобильный клиент)

Веб-приложение и мобильный клиент для автоматизации работы спортивного клуба. Позволяет клиентам просматривать каталог упражнений, изучать расписание тренировок и записываться на занятия онлайн.

Выполнила: Шевцова Полина Олеговна, группа ПИ-402.

## Структура проекта
- `backend/` — Django + Django REST Framework + SimpleJWT + CORS
- `frontend/` — React 19 + Vite + React Router (веб-клиент)
- `mobile/` — React Native + Expo SDK 58 + Expo Router (мобильное приложение)

Тематика: услуги зала → «категории», упражнения → «товары каталога», занятия расписания → «позиции корзины», запись на занятия → «заказ». Оплата в клубе, поэтому онлайн-оплаты нет.

## Как запустить

Нужны Python 3.12+ и Node.js 22+.

**Терминал 1: бэкенд**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 0.0.0.0:8000
```

**Терминал 2: веб-клиент** (http://localhost:5173)
```bash
cd frontend
npm install
npm run dev
```

**Терминал 3: мобильное приложение**
```bash
cd mobile
npm install
npx expo start
```

## Демо-пользователи (создаёт `seed_demo`)

| Роль | Логин | Пароль |
|---|---|---|
| Клиент | `client` | `demo-client-123` |
| Менеджер | `manager` | `demo-manager-123` |
| Тренер 1 | `trainer1` | `demo-trainer-123` |
| Тренер 2 | `trainer2` | `demo-trainer-123` |
