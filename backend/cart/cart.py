from django.utils import timezone

from schedule.models import Session

CART_SESSION_KEY = "cart"


class Cart:
    """Выбранные занятия. В сессии хранится список номеров, например [3, 7, 12]."""

    def __init__(self, request):
        self.session = request.session
        self.ids = list(self.session.get(CART_SESSION_KEY, []))

    def __contains__(self, session):
        return session.pk in self.ids

    def __len__(self):
        return len(self.ids)

    def add(self, session):
        if session.pk not in self.ids:
            self.ids.append(session.pk)
            self.save()

    def remove(self, session):
        if session.pk in self.ids:
            self.ids.remove(session.pk)
            self.save()

    def clear(self):
        self.ids = []
        self.save()

    def save(self):
        self.session[CART_SESSION_KEY] = self.ids
        self.session.modified = True

    def sessions(self):
        """Выбранные занятия, которые еще можно посетить (одним запросом к базе)."""
        found = list(
            Session.objects.filter(
                pk__in=self.ids, is_active=True, starts_at__gt=timezone.now()
            )
            .select_related("service", "trainer")
            .order_by("starts_at")
        )
        # если занятие скрыли или оно уже прошло, убираем его из списка
        if len(found) != len(self.ids):
            self.ids = [session.pk for session in found]
            self.save()
        return found