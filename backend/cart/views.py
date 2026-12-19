from decimal import Decimal

from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from catalog.models import Service
from schedule.models import Session

from .cart import Cart


def _redirect_back(request, fallback):
    """Возвращает пользователя на страницу, с которой он нажал кнопку."""
    next_url = request.POST.get("next", "")
    if next_url and url_has_allowed_host_and_scheme(
        next_url, allowed_hosts={request.get_host()}
    ):
        return redirect(next_url)
    return redirect(fallback)


@require_POST
def cart_add(request, session_id):
    session = get_object_or_404(Session, pk=session_id, is_active=True)
    cart = Cart(request)

    if session.starts_at <= timezone.now():
        messages.error(request, "Это занятие уже началось или прошло.")
    elif session.places_left <= 0:
        messages.error(request, "На это занятие не осталось свободных мест.")
    elif session in cart:
        messages.info(request, "Это занятие уже выбрано.")
    else:
        cart.add(session)
        messages.success(request, "Занятие добавлено. Стоимость смотрите на странице «Узнать стоимость».")
    return _redirect_back(request, "schedule:list")


@require_POST
def cart_remove(request, session_id):
    session = get_object_or_404(Session, pk=session_id)
    Cart(request).remove(session)
    messages.info(request, "Занятие убрано из выбранных.")
    return _redirect_back(request, "cart:detail")


def cart_detail(request):
    sessions = Cart(request).sessions()
    context = {
        "sessions": sessions,
        "total": sum((session.price for session in sessions), Decimal("0")),
        "services": Service.objects.all(),
    }
    return render(request, "cart/detail.html", context)