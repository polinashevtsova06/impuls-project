from datetime import datetime, time, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from catalog.models import Service
from schedule.models import Session, Trainer

TRAINERS = ["Тренер 1", "Тренер 2", "Тренер 3"]

DAYS_AHEAD = 21

# (slug услуги, номер тренера в списке TRAINERS, начало, конец, цена, мест, сложность)
TEMPLATE = [
    ("gym", 0, time(10, 0), time(12, 30), "600", 20, "beginner"),
    ("gym", 0, time(19, 30), time(21, 0), "600", 20, "intermediate"),
    ("pool", 1, time(8, 0), time(9, 0), "700", 12, "beginner"),
    ("pool", 1, time(20, 0), time(21, 0), "700", 12, "intermediate"),
    ("group", 2, time(18, 0), time(19, 0), "500", 15, "advanced"),
]


class Command(BaseCommand):
    help = "Создает тренеров и занятия на ближайшие три недели"

    def handle(self, *args, **options):
        trainers = [
            Trainer.objects.get_or_create(name=name)[0] for name in TRAINERS
        ]
        services = {service.slug: service for service in Service.objects.all()}
        if not all(slug in services for slug, *_ in TEMPLATE):
            raise CommandError("Сначала выполните: python manage.py seed_catalog")

        today = timezone.localdate()
        created = 0
        for offset in range(DAYS_AHEAD):
            day = today + timedelta(days=offset)
            for slug, trainer_index, start, end, price, capacity, difficulty in TEMPLATE:
                _, is_new = Session.objects.update_or_create(
                    service=services[slug],
                    trainer=trainers[trainer_index],
                    starts_at=timezone.make_aware(datetime.combine(day, start)),
                    defaults={
                        "ends_at": timezone.make_aware(datetime.combine(day, end)),
                        "price": Decimal(price),
                        "capacity": capacity,
                        "difficulty": difficulty,
                    },
                )
                created += is_new
        self.stdout.write(self.style.SUCCESS(f"Готово. Новых занятий: {created}"))