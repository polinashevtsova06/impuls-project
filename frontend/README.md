# Импульс: фронтенд (React + Vite)

```bash
npm install
npm run dev       # http://localhost:5173, прокси /api и /media на Django (127.0.0.1:8000)
npm run lint
npm test
npm run build
```

Адрес API задается в `.env` (`VITE_API_URL`, см. `.env.example`). Пусто: запросы идут через прокси Vite.
Если указать `VITE_API_URL=http://127.0.0.1:8000`, браузер обращается к Django напрямую и работает CORS.

Шрифт Montserrat Alternates подключен пакетом `@fontsource`. Gotham Pro (платный) подключите своими файлами:
положите их в `public/fonts` и добавьте `@font-face` в `src/index.css`.
