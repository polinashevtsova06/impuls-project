from datetime import datetime

from django.core.paginator import Paginator
from django.shortcuts import render
from django.utils import timezone

from cart.cart import Cart
from catalog.models import Exercise, Service

from .models import Session, Trainer

DAYS_PER_PAGE = 3

MONTH_NAMES = {
    1: "Январь",
    2: "Февраль",
    3: "Март",
    4: "Апрель",
    5: "Май",
    6: "Июнь",
    7: "Июль",
    8: "Август",
    9: "Сентябрь",
    10: "Октябрь",
    11: "Ноябрь",
    12: "Декабрь",
}


def schedule(request):
    sessions = Session.objects.filter(
        is_active=True, starts_at__gt=timezone.now()
    ).select_related("service", "trainer")

    # фильтр по услуге
    services = Service.objects.all()
    service_slug = request.GET.get("service", "")
    if service_slug and services.filter(slug=service_slug).exists():
        sessions = sessions.filter(service__slug=service_slug)
    else:
        service_slug = ""

    # фильтр по тренеру
    trainers = Trainer.objects.filter(is_active=True)
    trainer_id = request.GET.get("trainer", "")
    if trainer_id.isdigit() and trainers.filter(pk=trainer_id).exists():
        sessions = sessions.filter(trainer_id=trainer_id)
    else:
        trainer_id = ""

    # фильтр по сложности
    difficulty = request.GET.get("difficulty", "")
    if difficulty in Exercise.Difficulty.values:
        sessions = sessions.filter(difficulty=difficulty)
    else:
        difficulty = ""

    # месяцы, в которых есть занятия
    months = [
        {"value": f"{d.year}-{d.month:02d}", "label": MONTH_NAMES[d.month]}
        for d in sessions.datetimes("starts_at", "month")
    ]
    month = request.GET.get("month", "")
    month_values = [item["value"] for item in months]
    if month not in month_values:
        month = month_values[0] if month_values else ""

    # занятия выбранного месяца, сгруппированные по дням
    year = None
    days = []
    if month:
        year, month_number = (int(part) for part in month.split("-"))
        tz = timezone.get_current_timezone()
        first_day = timezone.make_aware(datetime(year, month_number, 1), tz)
        if month_number == 12:
            next_month = timezone.make_aware(datetime(year + 1, 1, 1), tz)
        else:
            next_month = timezone.make_aware(datetime(year, month_number + 1, 1), tz)

        sessions = sessions.filter(
            starts_at__gte=first_day, starts_at__lt=next_month
        ).order_by("starts_at")
        for session in sessions:
            day = timezone.localtime(session.starts_at).date()
            if not days or days[-1]["date"] != day:
                days.append({"date": day, "sessions": []})
            days[-1]["sessions"].append(session)

    page = Paginator(days, DAYS_PER_PAGE).get_page(request.GET.get("page"))

    context = {
        "services": services,
        "trainers": trainers,
        "months": months,
        "service_slug": service_slug,
        "trainer_id": trainer_id,
        "difficulty": difficulty,
        "difficulty_choices": Exercise.Difficulty.choices,
        "month": month,
        "year": year,
        "page": page,
        "in_cart": set(Cart(request).ids),
    }
    return render(request, "schedule/schedule.html", context)