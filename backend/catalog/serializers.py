from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import ConsultationRequest, Exercise, Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["id", "name", "slug", "description", "image"]


class ExerciseSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", read_only=True)
    service_slug = serializers.CharField(source="service.slug", read_only=True)
    muscle_group_display = serializers.CharField(
        source="get_muscle_group_display", read_only=True
    )
    difficulty_display = serializers.CharField(
        source="get_difficulty_display", read_only=True
    )

    class Meta:
        model = Exercise
        fields = [
            "id",
            "name",
            "slug",
            "service_name",
            "service_slug",
            "muscle_group",
            "muscle_group_display",
            "difficulty",
            "difficulty_display",
            "duration_min",
            "description",
            "image",
        ]
        read_only_fields = fields


class ConsultationSerializer(serializers.ModelSerializer):
    telegram = serializers.CharField(max_length=40)

    class Meta:
        model = ConsultationRequest
        fields = ["id", "last_name", "first_name", "telegram", "service"]

    def validate_telegram(self, value):
        value = value.strip()
        if not value.startswith("@"):
            value = "@" + value
        try:
            ConsultationRequest._meta.get_field("telegram").run_validators(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(list(error.messages))
        return value
