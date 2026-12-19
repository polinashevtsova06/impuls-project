from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.urls import reverse
from django.utils import timezone

from schedule.models import Session


class Booking(models.Model):
    """Запись клиента на одно или несколько занятий.

    Статус записи общий: его считает код по статусам строк (см. services.py).
    """

    class Status(models.TextChoices):
        NEW = "new", "Ждем вас"
        DONE = "done", "Посещено"
        CANCELLED = "cancelled", "Отменена"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Клиент",
        on_delete=models.PROTECT,
        related_name="bookings",
    )
    status = models.CharField(
        "Статус", max_length=20, choices=Status.choices, default=Status.NEW
    )
    created_at = models.DateTimeField("Создана", auto_now_add=True)

    class Meta:
        verbose_name = "запись"
        verbose_name_plural = "записи"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Запись №{self.pk}"

    @property
    def total(self):
        return sum((item.price for item in self.items.all()), Decimal("0"))

    def get_absolute_url(self):
        return reverse("orders:detail", args=[self.pk])

    @property
    def can_cancel(self):
        """Клиент может отменить запись, пока есть строки «Ждем вас» и все они впереди."""
        now = timezone.now()
        active = [item for item in self.items.all() if item.status == self.Status.NEW]
        return bool(active) and all(item.session.starts_at > now for item in active)


class BookingItem(models.Model):
    """Одна строка записи: занятие, цена на момент записи и свой статус."""

    booking = models.ForeignKey(
        Booking,
        verbose_name="Запись",
        on_delete=models.CASCADE,
        related_name="items",
    )
    session = models.ForeignKey(
        Session,
        verbose_name="Занятие",
        on_delete=models.PROTECT,
        related_name="booking_items",
    )
    price = models.DecimalField(
        "Цена, руб.",
        max_digits=8,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    status = models.CharField(
        "Статус",
        max_length=20,
        choices=Booking.Status.choices,
        default=Booking.Status.NEW,
    )

    class Meta:
        verbose_name = "строка записи"
        verbose_name_plural = "строки записи"
        constraints = [
            models.UniqueConstraint(
                fields=["booking", "session"], name="unique_session_in_booking"
            ),
            models.CheckConstraint(
                condition=models.Q(price__gt=0), name="booking_item_price_positive"
            ),
        ]

    def __str__(self):
        return f"{self.session} — {self.price} руб."