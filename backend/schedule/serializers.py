from rest_framework import serializers

from .models import Session, Trainer


class TrainerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trainer
        fields = ["id", "name"]


class SessionSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", read_only=True)
    service_slug = serializers.CharField(source="service.slug", read_only=True)
    trainer_name = serializers.CharField(source="trainer.name", read_only=True)
    difficulty_display = serializers.CharField(
        source="get_difficulty_display", read_only=True
    )
    places_left = serializers.IntegerField(read_only=True)

    class Meta:
        model = Session
        fields = [
            "id",
            "service",
            "service_name",
            "service_slug",
            "trainer",
            "trainer_name",
            "difficulty",
            "difficulty_display",
            "starts_at",
            "ends_at",
            "capacity",
            "places_left",
            "price",
        ]
        read_only_fields = fields
