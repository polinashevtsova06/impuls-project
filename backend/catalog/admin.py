from django.contrib import admin

from .models import ConsultationRequest, Exercise, Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "position")
    list_editable = ("position",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Exercise)
class ExerciseAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "service",
        "muscle_group",
        "difficulty",
        "duration_min",
        "is_active",
    )
    list_editable = ("duration_min", "is_active")
    list_filter = ("service", "muscle_group", "difficulty", "is_active")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    list_select_related = ("service",)


@admin.register(ConsultationRequest)
class ConsultationRequestAdmin(admin.ModelAdmin):
    list_display = ("last_name", "first_name", "telegram", "service", "created_at", "is_processed")
    list_editable = ("is_processed",)
    list_filter = ("is_processed", "service")
    search_fields = ("last_name", "first_name", "telegram")
    readonly_fields = ("created_at",)
    list_select_related = ("service",)