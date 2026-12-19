# Импульс: мобильное приложение (Expo, React Native)

Клиент фитнес-клуба: каталог упражнений, расписание, выбор занятий, стоимость, запись и отмена, профиль.
Работает с тем же Django API, что и веб-клиент (`../backend`). Expo SDK 58, Expo Router, JavaScript.

## Запуск на Windows

Нужны Node.js 22+ и Python 3.12+. Компьютер и телефон должны быть в одной сети Wi-Fi.

**1. Django (терминал 1).** Обязательно с адресом `0.0.0.0`, иначе телефон не достучится:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 0.0.0.0:8000
```

При первом запуске Windows спросит про брандмауэр: разрешите Python доступ в частных сетях.

**2. Приложение (терминал 2).**

```bash
cd mobile
npm install
npx expo start
```

- **Телефон:** установите Expo Go (Google Play или App Store), отсканируйте QR-код из терминала
  (Android: из приложения Expo Go, iPhone: камерой).
- **Браузер:** нажмите в терминале `w` или запустите `npx expo start --web` (откроется http://localhost:8081).
  В браузере токены лежат в localStorage вместо защищенного хранилища, это только для разработки.
- **Эмулятор Android:** создайте файл `.env.local` со строкой `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000`.

Адрес API определяется автоматически: IP компьютера, с которого загружено приложение, и порт 8000.
Если приложение пишет, что сервер недоступен, узнайте IP компьютера (`ipconfig`, строка «IPv4-адрес»),
создайте `.env.local` (образец: `.env.example`) со строкой `EXPO_PUBLIC_API_URL=http://192.168.1.10:8000`
(ваш IP) и перезапустите `npx expo start -c`. Режим `--tunnel` не поможет: он открывает только Expo, а не Django.

Демо-вход: `client` / `demo-client-123`.

## Команды

```bash
npm run lint     # expo lint
npm test         # jest-expo, 29 тестов
npx expo export --platform android   # проверка, что приложение собирается (также ios и web)
```

## Экраны

| Экран | Файл | Доступ |
|---|---|---|
| Упражнения: поиск, фильтры, бесконечная прокрутка, потяните для обновления | `src/app/(tabs)/index.jsx` | все |
| Расписание: услуга, месяц, сложность, «Записаться» | `src/app/(tabs)/schedule.jsx` | все |
| Стоимость (корзина) | `src/app/(tabs)/cart.jsx` | все |
| Профиль и мои записи | `src/app/(tabs)/profile.jsx` | все (без входа: кнопки «Войти», «Регистрация») |
| Упражнение | `src/app/exercise/[id].jsx` | все |
| Вход, регистрация (модальные окна) | `src/app/login.jsx`, `register.jsx` | все |
| Подтверждение записи | `src/app/checkout.jsx` | вошедшие (`Stack.Protected`) |
| Запись, отмена | `src/app/bookings/[id].jsx` | вошедшие |
| Мои данные | `src/app/profile-edit.jsx` | вошедшие |

## Что внутри

- `src/api.js`: запросы с тайм-аутом 10 с, JWT, один общий refresh на все параллельные 401, ошибки полей DRF.
- `src/storage/tokens.js`: токены в SecureStore (Keychain/Keystore), в браузере localStorage.
- `src/context/`: вход и корзина (номера занятий в AsyncStorage; цены и места всегда с сервера).
- Состояния «загрузка / ошибка с повтором / пусто» на каждом экране; формы с клавиатурой
  (`KeyboardAvoidingView`, `keyboardShouldPersistTaps`, `returnKeyType`, `keyboardType`).
- Главные действия лежат в нижней панели; области нажатия не меньше 48; подтверждение отмены записи системным диалогом.

Расширения: бесконечная прокрутка каталога; офлайн-режим каталога (последний загруженный список
и плашка «Нет соединения», без отдельной библиотеки определения сети).

## Сборка APK

В этой среде APK не собирался: нужны аккаунт Expo и интернет. Команды (из папки `mobile`):

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

В `app.json` для сборки без HTTPS включено `usesCleartextTraffic` (плагин `expo-build-properties`).
Для публикации поднимите API на HTTPS и уберите этот параметр.
