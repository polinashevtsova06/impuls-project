from django.core.validators import MinValueValidator
from django.db import models
from django.urls import reverse
from django.core.validators import RegexValidator


class Service(models.Model):
    """Услуга клуба: тренажёрный зал, бассейн, групповые, индивидуальные."""

    name = models.CharField("Название", max_length=100, unique=True)
    slug = models.SlugField("Адрес (slug)", max_length=100, unique=True)
    description = models.TextField("Описание", blank=True)
    image = models.ImageField("Фото", upload_to="services/", blank=True)
    position = models.PositiveSmallIntegerField("Порядок на сайте", default=0)

    class Meta:
        verbose_name = "услуга"
        verbose_name_plural = "услуги"
        ordering = ["position", "name"]

    def __str__(self):
        return self.name
    
    def get_absolute_url(self):
        return reverse("catalog:exercise_list_by_service", args=[self.slug])


class Exercise(models.Model):
    """Упражнение из каталога клуба."""

    class MuscleGroup(models.TextChoices):
        CHEST = "chest", "Грудь"
        BACK = "back", "Спина"
        LEGS = "legs", "Ноги"
        GLUTES = "glutes", "Ягодицы"
        SHOULDERS = "shoulders", "Плечи"
        ARMS = "arms", "Руки"
        ABS = "abs", "Пресс"
        FULL_BODY = "full_body", "Все тело"

    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Начальный"
        INTERMEDIATE = "intermediate", "Средний"
        ADVANCED = "advanced", "Продвинутый"

    service = models.ForeignKey(
        Service,
        verbose_name="Услуга",
        on_delete=models.PROTECT,
        related_name="exercises",
    )
    name = models.CharField("Название", max_length=200)
    slug = models.SlugField("Адрес (slug)", max_length=200, unique=True)
    muscle_group = models.CharField(
        "Группа мышц",
        max_length=20,
        choices=MuscleGroup.choices,
        default=MuscleGroup.FULL_BODY,
    )
    difficulty = models.CharField(
        "Сложность",
        max_length=20,
        choices=Difficulty.choices,
        default=Difficulty.BEGINNER,
    )
    duration_min = models.PositiveSmallIntegerField(
        "Длительность, мин",
        validators=[MinValueValidator(1)],
    )
    description = models.TextField("Описание", blank=True)
    image = models.ImageField("Фото", upload_to="exercises/", blank=True)
    is_active = models.BooleanField("Показывать на сайте", default=True)
    search_index = models.TextField(editable=False, blank=True)
    created_at = models.DateTimeField("Добавлено", auto_now_add=True)
    updated_at = models.DateTimeField("Изменено", auto_now=True)

    class Meta:
        verbose_name = "упражнение"
        verbose_name_plural = "упражнения"
        ordering = ["name"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(duration_min__gt=0),
                name="exercise_duration_positive",
            ),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.search_index = f"{self.name} {self.description}".lower()
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse("catalog:exercise_detail", args=[self.slug])
    
class ConsultationRequest(models.Model):
    """Заявка «Хочу проконсультироваться» с формы на сайте."""

    last_name = models.CharField("Фамилия", max_length=100)
    first_name = models.CharField("Имя", max_length=100)
    telegram = models.CharField(
        "Ник в Telegram",
        max_length=33,
        validators=[
            RegexValidator(
                r"^@[A-Za-z0-9_]{5,32}$",
                "Введите ник латиницей: от 5 до 32 символов, цифры и «_» (например, @impuls_club).",
            )
        ],
    )
    service = models.ForeignKey(
        Service,
        verbose_name="Услуга",
        on_delete=models.PROTECT,
        related_name="consultation_requests",
    )
    is_processed = models.BooleanField("Обработана", default=False)
    created_at = models.DateTimeField("Получена", auto_now_add=True)

    class Meta:
        verbose_name = "заявка на консультацию"
        verbose_name_plural = "заявки на консультацию"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.last_name} {self.first_name} ({self.telegram})"