from django.contrib import admin, messages

from .models import Booking, BookingItem
from .services import BookingError, cancel_booking, complete_booking


class BookingItemInline(admin.TabularInline):
    model = BookingItem
    extra = 0
    can_delete = False
    readonly_fields = ("session", "price", "status")

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "status", "total_display", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("user__username", "user__first_name", "user__last_name")
    readonly_fields = ("user", "status", "created_at")
    inlines = [BookingItemInline]
    actions = ["mark_done", "cancel"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user").prefetch_related("items")

    @admin.display(description="Сумма, руб.")
    def total_display(self, booking):
        return booking.total

    def _apply(self, request, queryset, action, result_text):
        done = 0
        for booking in queryset:
            try:
                action(booking)
                done += 1
            except BookingError as error:
                self.message_user(request, f"{booking}: {error}", level=messages.WARNING)
        self.message_user(request, f"{result_text}: {done}")

    @admin.action(description="Отметить посещение", permissions=["change"])
    def mark_done(self, request, queryset):
        self._apply(request, queryset, complete_booking, "Отмечено посещений")

    @admin.action(description="Отменить и вернуть места", permissions=["change"])
    def cancel(self, request, queryset):
        self._apply(request, queryset, cancel_booking, "Отменено записей")