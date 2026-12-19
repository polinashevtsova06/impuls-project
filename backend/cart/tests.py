from decimal import Decimal

from django.test import TestCase
from django.urls import reverse

from schedule.testing import make_session


class CartTests(TestCase):
    def add(self, session):
        return self.client.post(reverse("cart:add", args=[session.pk]))

    def test_session_is_added_once(self):
        session = make_session()
        self.add(session)
        self.add(session)
        self.assertEqual(self.client.session["cart"], [session.pk])

    def test_full_session_is_not_added(self):
        session = make_session(capacity=1, booked=1)
        self.add(session)
        self.assertEqual(self.client.session.get("cart", []), [])

    def test_past_session_is_not_added(self):
        session = make_session(days=-1)
        self.add(session)
        self.assertEqual(self.client.session.get("cart", []), [])

    def test_adding_requires_post(self):
        session = make_session()
        response = self.client.get(reverse("cart:add", args=[session.pk]))
        self.assertEqual(response.status_code, 405)

    def test_cart_page_counts_total(self):
        first = make_session(days=1, price="600")
        second = make_session(days=2, price="700")
        self.add(first)
        self.add(second)
        response = self.client.get(reverse("cart:detail"))
        self.assertEqual(response.context["total"], Decimal("1300"))