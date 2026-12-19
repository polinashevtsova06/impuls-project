from django.urls import path
from rest_framework import generics, permissions, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.routers import DefaultRouter

from .models import Exercise, Service
from .serializers import (
    ConsultationSerializer,
    ExerciseSerializer,
    ServiceSerializer,
)

# значение параметра ?ordering= : поле для order_by
ORDERING = {
    "name": "name",
    "duration": "duration_min",
    "-duration": "-duration_min",
    "new": "-created_at",
}


class ExercisePagination(PageNumberPagination):
    page_size = 8


class ServiceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer
    permission_classes = [permissions.AllowAny]


class ExerciseViewSet(viewsets.ReadOnlyModelViewSet):
    """Каталог упражнений: поиск, фильтры, сортировка и страницы (по 8)."""

    serializer_class = ExerciseSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = ExercisePagination

    def get_queryset(self):
        queryset = Exercise.objects.filter(is_active=True).select_related("service")
        if self.action != "list":
            return queryset

        params = self.request.query_params
        service = params.get("service", "")
        if service:
            queryset = queryset.filter(service__slug=service)

        search = params.get("search", "").strip()
        if search:
            queryset = queryset.filter(search_index__contains=search.lower())

        muscle = params.get("muscle", "")
        if muscle in Exercise.MuscleGroup.values:
            queryset = queryset.filter(muscle_group=muscle)

        difficulty = params.get("difficulty", "")
        if difficulty in Exercise.Difficulty.values:
            queryset = queryset.filter(difficulty=difficulty)

        ordering = ORDERING.get(params.get("ordering", ""), "name")
        return queryset.order_by(ordering, "pk")


class ConsultationCreateView(generics.CreateAPIView):
    """Заявка на консультацию: открыта всем."""

    serializer_class = ConsultationSerializer
    permission_classes = [permissions.AllowAny]


router = DefaultRouter()
router.register("services", ServiceViewSet)
router.register("exercises", ExerciseViewSet, basename="exercise")

urlpatterns = [
    path("consult/", ConsultationCreateView.as_view(), name="api_consult"),
] + router.urls
