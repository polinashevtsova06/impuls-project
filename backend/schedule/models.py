from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from catalog.models import Exercise, Service


class Trainer(models.Model):
    name = models.CharField("Имя", max_length=100)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        verbose_name="Пользователь сайта",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="trainer_profile",
    )
    is_active = models.BooleanField("Работает", default=True)

    class Meta:
        verbose_name = "тренер"
        verbose_name_plural = "тренеры"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Session(models.Model):
    """Занятие в расписании: услуга, тренер, время, места и цена."""

    service = models.ForeignKey(
        Service,
        verbose_name="Услуга",
        on_delete=models.PROTECT,
        related_name="sessions",
    )
    trainer = models.ForeignKey(
        Trainer,
        verbose_name="Тренер",
        on_delete=models.PROTECT,
        related_name="sessions",
    )
    difficulty = models.CharField(
        "Сложность",
        max_length=20,
        choices=Exercise.Difficulty.choices,
        default=Exercise.Difficulty.BEGINNER,
    )
    starts_at = models.DateTimeField("Начало")
    ends_at = models.DateTimeField("Окончание")
    capacity = models.PositiveSmallIntegerField(
        "Всего мест", default=10, validators=[MinValueValidator(1)]
    )
    booked = models.PositiveSmallIntegerField("Записано", default=0)
    price = models.DecimalField(
        "Цена, руб.",
        max_digits=8,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    is_active = models.BooleanField("Показывать в расписании", default=True)
    created_at = models.DateTimeField("Добавлено", auto_now_add=True)

    class Meta:
        verbose_name = "занятие"
        verbose_name_plural = "занятия"
        ordering = ["starts_at"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(ends_at__gt=models.F("starts_at")),
                name="session_ends_after_start",
            ),
            models.CheckConstraint(
                condition=models.Q(booked__lte=models.F("capacity")),
                name="session_booked_within_capacity",
            ),
            models.CheckConstraint(
                condition=models.Q(price__gt=0),
                name="session_price_positive",
            ),
            models.UniqueConstraint(
                fields=["service", "trainer", "starts_at"],
                name="unique_session_slot",
            ),
        ]

    def __str__(self):
        start = timezone.localtime(self.starts_at)
        return f"{self.service} — {start:%d.%m.%Y %H:%M}"

    def clean(self):
        if self.starts_at and self.ends_at and self.ends_at <= self.starts_at:
            raise ValidationError("Время окончания должно быть позже времени начала.")
        if self.capacity is not None and self.booked is not None and self.booked > self.capacity:
            raise ValidationError(
                {"capacity": "Мест не может быть меньше, чем уже записано."}
            )

    @property
    def places_left(self):
        return self.capacity - self.booked