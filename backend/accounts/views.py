from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render

from cart.cart import Cart

from .forms import RegisterForm


def register(request):
    if request.user.is_authenticated:
        return redirect("accounts:profile")

    form = RegisterForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        login(request, user)
        messages.success(request, "Добро пожаловать в «Импульс»!")
        # если человек успел выбрать занятия, возвращаем его к ним
        if len(Cart(request)):
            return redirect("cart:detail")
        return redirect("accounts:profile")
    return render(request, "accounts/register.html", {"form": form})


@login_required
def profile(request):
    bookings = request.user.bookings.prefetch_related(
        "items__session__service", "items__session__trainer"
    )
    return render(request, "accounts/profile.html", {"bookings": bookings})