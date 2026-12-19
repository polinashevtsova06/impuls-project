from django.contrib.auth.forms import AuthenticationForm, UserCreationForm

from .models import User


class StyledFormMixin:
    """Добавляет полям класс оформления и подсказку внутри поля."""

    placeholders = {}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for name, field in self.fields.items():
            field.widget.attrs.update(
                {
                    "class": "auth-input",
                    "placeholder": self.placeholders.get(name, field.label),
                }
            )


class LoginForm(StyledFormMixin, AuthenticationForm):
    placeholders = {"username": "Логин", "password": "Пароль"}


class RegisterForm(StyledFormMixin, UserCreationForm):
    placeholders = {
        "username": "Логин",
        "first_name": "Имя",
        "last_name": "Фамилия",
        "password1": "Пароль",
        "password2": "Повторите пароль",
    }

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("username", "first_name", "last_name")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["first_name"].required = True
        self.fields["last_name"].required = True