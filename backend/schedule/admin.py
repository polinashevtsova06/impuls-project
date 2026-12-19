from django.contrib import admin

from .models import Session, Trainer


@admin.register(Trainer)
class TrainerAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "is_active")
    list_editable = ("is_active",)
    search_fields = ("name",)
    autocomplete_fields = ("user",)


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = (
        "service",
        "trainer",
        "difficulty",
        "starts_at",
        "ends_at",
        "price",
        "capacity",
        "booked",
        "is_active",
    )
    list_filter = ("service", "trainer", "difficulty", "is_active")
    list_editable = ("is_active",)
    date_hierarchy = "starts_at"
    readonly_fields = ("booked",)
    list_select_related = ("service", "trainer")