from rest_framework import serializers

from schedule.serializers import SessionSerializer

from .models import Booking, BookingItem
from .services import BookingError, create_booking


class BookingItemSerializer(serializers.ModelSerializer):
    session = SessionSerializer(read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = BookingItem
        fields = ["id", "session", "price", "status", "status_display"]
        read_only_fields = fields


class BookingSerializer(serializers.ModelSerializer):
    """Запись клиента. Клиент присылает только session_ids: цены и статусы считает сервер."""

    session_ids = serializers.ListField(
        child=serializers.IntegerField(min_value=1),
        write_only=True,
        allow_empty=False,
        max_length=20,
    )
    items = BookingItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    can_cancel = serializers.BooleanField(read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "status",
            "status_display",
            "created_at",
            "total",
            "can_cancel",
            "items",
            "session_ids",
        ]
        read_only_fields = ["status", "created_at"]

    def validate_session_ids(self, ids):
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError("Занятие повторяется в списке.")
        return ids

    def create(self, validated_data):
        user = self.context["request"].user
        try:
            return create_booking(user, validated_data["session_ids"])
        except BookingError as error:
            raise serializers.ValidationError({"detail": str(error)})
