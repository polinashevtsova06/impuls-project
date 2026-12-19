import re
from datetime import datetime

from django.utils import timezone
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter

from catalog.models import Exercise

from .models import Session, Trainer
from .serializers import SessionSerializer, TrainerSerializer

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

MONTH_RE = re.compile(r"^(\d{4})-(0[1-9]|1[0-2])$")
MAX_IDS = 50


def _int_list(text):
    return [int(part) for part in text.split(",") if part.isdigit() and len(part) <= 9][:MAX_IDS]


class TrainerViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Trainer.objects.filter(is_active=True)
    serializer_class = TrainerSerializer
    permission_classes = [permissions.AllowAny]


class SessionViewSet(viewsets.ReadOnlyModelViewSet):
    """Будущие занятия расписания. Фильтры: service, trainer, difficulty, month, ids."""

    serializer_class = SessionSerializer
    permission_classes = [permissions.AllowAny]

    def _base_queryset(self):
        params = self.request.query_params
        queryset = Session.objects.filter(
            is_active=True, starts_at__gt=timezone.now()
        ).select_related("service", "trainer")

        service = params.get("service", "")
        if service:
            queryset = queryset.filter(service__slug=service)

        trainer = params.get("trainer", "")
        if trainer.isdigit() and len(trainer) <= 9:
            queryset = queryset.filter(trainer_id=int(trainer))

        difficulty = params.get("difficulty", "")
        if difficulty in Exercise.Difficulty.values:
            queryset = queryset.filter(difficulty=difficulty)

        ids = params.get("ids", "")
        if ids:
            queryset = queryset.filter(pk__in=_int_list(ids))
        return queryset

    def get_queryset(self):
        queryset = self._base_queryset()
        if self.action != "list":
            return queryset

        match = MONTH_RE.match(self.request.query_params.get("month", ""))
        if match:
            year, month = int(match.group(1)), int(match.group(2))
            tz = timezone.get_current_timezone()
            first = timezone.make_aware(datetime(year, month, 1), tz)
            if month == 12:
                following = timezone.make_aware(datetime(year + 1, 1, 1), tz)
            else:
                following = timezone.make_aware(datetime(year, month + 1, 1), tz)
            queryset = queryset.filter(starts_at__gte=first, starts_at__lt=following)
        return queryset.order_by("starts_at", "pk")

    @action(detail=False, methods=["get"])
    def months(self, request):
        """Месяцы, в которых есть занятия (с учетом остальных фильтров)."""
        result = [
            {
                "value": f"{d.year}-{d.month:02d}",
                "label": MONTH_NAMES[d.month],
                "year": d.year,
            }
            for d in self._base_queryset().datetimes("starts_at", "month")
        ]
        return Response(result)


router = DefaultRouter()
router.register("sessions", SessionViewSet, basename="session")
router.register("trainers", TrainerViewSet, basename="trainer")

urlpatterns = router.urls
