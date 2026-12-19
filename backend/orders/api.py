from rest_framework import mixins, serializers, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter

from .serializers import BookingSerializer
from .services import BookingError, cancel_booking


class BookingViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    """Записи текущего пользователя. Чужая запись: 404."""

    serializer_class = BookingSerializer

    def get_queryset(self):
        return self.request.user.bookings.prefetch_related(
            "items__session__service", "items__session__trainer"
        )

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if not booking.can_cancel:
            raise serializers.ValidationError(
                {"detail": "Эту запись уже нельзя отменить. Позвоните в клуб: +7 (777) 777-77-77."}
            )
        try:
            cancel_booking(booking)
        except BookingError as error:
            raise serializers.ValidationError({"detail": str(error)})
        booking = self.get_queryset().get(pk=booking.pk)
        return Response(self.get_serializer(booking).data)


router = DefaultRouter()
router.register("bookings", BookingViewSet, basename="booking")

urlpatterns = router.urls
