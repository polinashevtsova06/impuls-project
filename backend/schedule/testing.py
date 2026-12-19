from datetime import timedelta
from decimal import Decimal

from django.utils import timezone

from catalog.models import Service

from .models import Session, Trainer


def make_session(days=1, capacity=5, price="600", **extra):
    """Создает занятие для тестов: через `days` дней от сейчас (можно отрицательное число).

    Можно передать trainer=..., иначе используется «Тренер 1».
    """
    service, _ = Service.objects.get_or_create(
        slug="gym", defaults={"name": "Тренажерный зал"}
    )
    trainer = extra.pop("trainer", None)
    if trainer is None:
        trainer, _ = Trainer.objects.get_or_create(name="Тренер 1")
    start = (timezone.now() + timedelta(days=days)).replace(second=0, microsecond=0)
    return Session.objects.create(
        service=service,
        trainer=trainer,
        starts_at=start,
        ends_at=start + timedelta(hours=1),
        capacity=capacity,
        price=Decimal(price),
        **extra,
    )
