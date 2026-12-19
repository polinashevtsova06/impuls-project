# Импульс: бэкенд (Django + DRF)

```bash
python -m venv venv
venv\Scripts\activate          # Linux/macOS: source venv/bin/activate
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 0.0.0.0:8000    # 0.0.0.0: чтобы был доступен телефону в той же сети
```

- API: `/api/...` (описание в корневом README), админка: `/admin/`, старый сайт на шаблонах: `/`.
- Настройки API: `config/settings.py` (`REST_FRAMEWORK`, `SIMPLE_JWT`, `CORS_ALLOWED_ORIGINS`).
- Переменные окружения: `DJANGO_SECRET_KEY`, `DJANGO_DEBUG` (по умолчанию 1; для сервера задайте 0 и `ALLOWED_HOSTS`).
- Проверки: `python manage.py check`, `python manage.py makemigrations --check`, `python manage.py test`.

Демо-пользователи после `seed_demo`: client / demo-client-123, manager / demo-manager-123,
trainer1 и trainer2 / demo-trainer-123.
