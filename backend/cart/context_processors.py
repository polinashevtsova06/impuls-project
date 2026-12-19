from .cart import Cart


def cart(request):
    """Количество выбранных занятий для значка в меню."""
    return {"cart_count": len(Cart(request))}