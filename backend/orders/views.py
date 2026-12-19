from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from cart.cart import Cart

from .models import Booking
from .services import BookingError, cancel_booking, create_booking


@require_POST
def checkout(request):
    if not request.user.is_authenticated:
        messages.info(request, "Войдите в личный кабинет, чтобы записаться.")
        return redirect("accounts:login")

    cart = Cart(request)
    chosen = len(cart)
    sessions = cart.sessions()
    if not sessions:
        messages.error(request, "Выберите занятия в расписании.")
        return redirect("schedule:list")
    if len(sessions) != chosen:
        messages.error(
            request,
            "Некоторые занятия стали недоступны и убраны из списка. Проверьте его и подтвердите запись еще раз.",
        )
        return redirect("cart:detail")

    try:
        booking = create_booking(request.user, [session.pk for session in sessions])
    except BookingError as error:
        messages.error(request, str(error))
        return redirect("cart:detail")

    cart.clear()
    messages.success(
        request, "Вы записаны! Ждем вас в клубе. Оплата услуг: на месте, перед посещением."
    )
    return redirect(booking)


@login_required
def booking_detail(request, pk):
    booking = get_object_or_404(
        Booking.objects.prefetch_related("items__session__service", "items__session__trainer"),
        pk=pk,
        user=request.user,
    )
    return render(request, "orders/booking_detail.html", {"booking": booking})


@login_required
@require_POST
def booking_cancel(request, pk):
    booking = get_object_or_404(
        Booking.objects.prefetch_related("items__session"), pk=pk, user=request.user
    )
    if not booking.can_cancel:
        messages.error(
            request,
            "Эту запись уже нельзя отменить. Позвоните в клуб: +7 (777) 777-77-77.",
        )
    else:
        try:
            cancel_booking(booking)
            messages.success(request, "Запись отменена, места возвращены.")
        except BookingError as error:
            messages.error(request, str(error))
    return redirect(booking)