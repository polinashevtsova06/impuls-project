from django.db import transaction
from django.db.models import F
from django.utils import timezone

from schedule.models import Session

from .models import Booking, BookingItem


class BookingError(Exception):
    """Действие невозможно; текст ошибки можно показать пользователю."""


def _refresh_status(booking):
    """Пересчитывает общий статус записи по статусам ее строк."""
    statuses = set(booking.items.values_list("status", flat=True))
    if Booking.Status.NEW in statuses:
        new_status = Booking.Status.NEW
    elif statuses == {Booking.Status.CANCELLED}:
        new_status = Booking.Status.CANCELLED
    else:
        new_status = Booking.Status.DONE
    if booking.status != new_status:
        booking.status = new_status
        booking.save(update_fields=["status"])


@transaction.atomic
def create_booking(user, session_ids):
    sessions = list(
        Session.objects.filter(pk__in=session_ids, is_active=True).order_by("starts_at")
    )
    if not sessions or len(sessions) != len(set(session_ids)):
        raise BookingError("Некоторые занятия больше недоступны. Обновите список.")

    now = timezone.now()
    for session in sessions:
        if session.starts_at <= now:
            raise BookingError(f"Занятие «{session}» уже началось.")
        if session.places_left <= 0:
            raise BookingError(f"На занятие «{session}» не осталось мест.")

    already = BookingItem.objects.filter(
        booking__user=user, session__in=sessions
    ).exclude(status=Booking.Status.CANCELLED)
    if already.exists():
        raise BookingError("Вы уже записаны на одно из выбранных занятий.")

    booking = Booking.objects.create(user=user)
    BookingItem.objects.bulk_create(
        [BookingItem(booking=booking, session=s, price=s.price) for s in sessions]
    )

    for session in sessions:
        # занимаем место одним условным запросом: он сработает, только если место еще есть
        taken = Session.objects.filter(
            pk=session.pk, booked__lt=F("capacity")
        ).update(booked=F("booked") + 1)
        if not taken:
            raise BookingError(f"На занятие «{session}» только что закончились места.")

    return booking


@transaction.atomic
def cancel_item(item):
    """Отменяет одну строку записи и возвращает место на занятие."""
    item = BookingItem.objects.select_related("booking").get(pk=item.pk)
    if item.status != Booking.Status.NEW:
        raise BookingError("Отменить можно только позицию со статусом «Ждем вас».")

    Session.objects.filter(pk=item.session_id, booked__gt=0).update(
        booked=F("booked") - 1
    )
    item.status = Booking.Status.CANCELLED
    item.save(update_fields=["status"])
    _refresh_status(item.booking)
    return item


@transaction.atomic
def complete_item(item):
    """Отмечает, что клиент посетил занятие."""
    item = BookingItem.objects.select_related("booking", "session").get(pk=item.pk)
    if item.status != Booking.Status.NEW:
        raise BookingError("Отметить посещение можно только у позиции со статусом «Ждем вас».")
    if item.session.starts_at > timezone.now():
        raise BookingError("Занятие еще не началось.")

    item.status = Booking.Status.DONE
    item.save(update_fields=["status"])
    _refresh_status(item.booking)
    return item


@transaction.atomic
def cancel_booking(booking):
    """Отменяет все активные строки записи и возвращает места."""
    booking = Booking.objects.get(pk=booking.pk)
    items = list(booking.items.filter(status=Booking.Status.NEW))
    if not items:
        raise BookingError("Отменить можно только запись со статусом «Ждем вас».")

    Session.objects.filter(
        pk__in=[item.session_id for item in items], booked__gt=0
    ).update(booked=F("booked") - 1)
    BookingItem.objects.filter(pk__in=[item.pk for item in items]).update(
        status=Booking.Status.CANCELLED
    )
    _refresh_status(booking)
    return booking


@transaction.atomic
def complete_booking(booking):
    """Отмечает посещение всех активных строк записи."""
    booking = Booking.objects.get(pk=booking.pk)
    items = list(booking.items.select_related("session").filter(status=Booking.Status.NEW))
    if not items:
        raise BookingError("Отметить посещение можно только у записи со статусом «Ждем вас».")

    now = timezone.now()
    if any(item.session.starts_at > now for item in items):
        raise BookingError("Занятия еще не начались.")

    BookingItem.objects.filter(pk__in=[item.pk for item in items]).update(
        status=Booking.Status.DONE
    )
    _refresh_status(booking)
    return booking