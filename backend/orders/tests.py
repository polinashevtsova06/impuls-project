from decimal import Decimal
from io import StringIO
from unittest.mock import PropertyMock, patch

from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from catalog.models import Exercise
from schedule.models import Session
from schedule.testing import make_session

from .models import Booking, BookingItem
from .services import cancel_item, complete_item, create_booking


class BookingTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.buyer = User.objects.create_user("anna", password="test-pass-123")
        cls.other = User.objects.create_user("boris", password="test-pass-123")

    def add(self, session):
        return self.client.post(reverse("cart:add", args=[session.pk]))

    def make_booking(self, user):
        session = make_session()
        return create_booking(user, [session.pk])

    def test_checkout_requires_login(self):
        session = make_session()
        self.add(session)
        response = self.client.post(reverse("orders:checkout"))
        self.assertRedirects(response, reverse("accounts:login"))
        self.assertFalse(Booking.objects.exists())

    def test_checkout_creates_booking_and_takes_a_place(self):
        session = make_session(price="600")
        self.client.force_login(self.buyer)
        self.add(session)
        response = self.client.post(reverse("orders:checkout"))

        booking = Booking.objects.get(user=self.buyer)
        self.assertRedirects(response, booking.get_absolute_url())
        self.assertEqual(booking.total, Decimal("600"))
        session.refresh_from_db()
        self.assertEqual(session.booked, 1)
        self.assertEqual(self.client.session["cart"], [])

    def test_booking_keeps_price_at_booking_time(self):
        session = make_session(price="600")
        self.client.force_login(self.buyer)
        self.add(session)
        self.client.post(reverse("orders:checkout"))

        Session.objects.filter(pk=session.pk).update(price=Decimal("900"))
        booking = Booking.objects.get(user=self.buyer)
        self.assertEqual(booking.items.get().price, Decimal("600"))

    def test_cannot_book_same_session_twice(self):
        session = make_session()
        self.client.force_login(self.buyer)
        self.add(session)
        self.client.post(reverse("orders:checkout"))
        self.add(session)
        self.client.post(reverse("orders:checkout"))

        self.assertEqual(Booking.objects.count(), 1)
        session.refresh_from_db()
        self.assertEqual(session.booked, 1)

    def test_full_session_creates_nothing(self):
        session = make_session(capacity=1)
        self.client.force_login(self.buyer)
        self.add(session)
        Session.objects.filter(pk=session.pk).update(booked=1)
        response = self.client.post(reverse("orders:checkout"))

        self.assertRedirects(response, reverse("cart:detail"))
        self.assertFalse(Booking.objects.exists())

    def test_failure_in_the_middle_rolls_back_everything(self):
        first = make_session(days=1)
        second = make_session(days=2, capacity=1)
        self.client.force_login(self.buyer)
        self.add(first)
        self.add(second)
        Session.objects.filter(pk=second.pk).update(booked=1)

        # делаем вид, что проверки мест прошли, а второе место заняли за миг до нас
        with patch.object(Session, "places_left", new_callable=PropertyMock, return_value=1):
            response = self.client.post(reverse("orders:checkout"))

        self.assertRedirects(response, reverse("cart:detail"))
        self.assertFalse(Booking.objects.exists())
        first.refresh_from_db()
        self.assertEqual(first.booked, 0)

    def test_cancel_returns_places(self):
        session = make_session()
        self.client.force_login(self.buyer)
        self.add(session)
        self.client.post(reverse("orders:checkout"))
        booking = Booking.objects.get(user=self.buyer)

        self.client.post(reverse("orders:cancel", args=[booking.pk]))
        booking.refresh_from_db()
        session.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.CANCELLED)
        self.assertEqual(session.booked, 0)

    def test_started_booking_cannot_be_cancelled_by_client(self):
        session = make_session(days=-1, booked=1)
        booking = Booking.objects.create(user=self.buyer)
        BookingItem.objects.create(booking=booking, session=session, price=session.price)
        self.client.force_login(self.buyer)

        self.client.post(reverse("orders:cancel", args=[booking.pk]))
        booking.refresh_from_db()
        session.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.NEW)
        self.assertEqual(session.booked, 1)

    def test_foreign_booking_is_404(self):
        booking = self.make_booking(self.buyer)
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(booking.get_absolute_url()).status_code, 404)
        response = self.client.post(reverse("orders:cancel", args=[booking.pk]))
        self.assertEqual(response.status_code, 404)

    def test_anonymous_is_sent_to_login(self):
        booking = self.make_booking(self.buyer)
        response = self.client.get(booking.get_absolute_url())
        self.assertRedirects(
            response, f"{reverse('accounts:login')}?next={booking.get_absolute_url()}"
        )

    def test_items_have_independent_statuses(self):
        first = make_session(days=1)
        second = make_session(days=2)
        booking = create_booking(self.buyer, [first.pk, second.pk])

        cancel_item(booking.items.get(session=first))

        booking.refresh_from_db()
        first.refresh_from_db()
        second.refresh_from_db()
        self.assertEqual(booking.items.get(session=first).status, Booking.Status.CANCELLED)
        self.assertEqual(booking.items.get(session=second).status, Booking.Status.NEW)
        self.assertEqual(booking.status, Booking.Status.NEW)
        self.assertEqual(first.booked, 0)
        self.assertEqual(second.booked, 1)

    def test_booking_status_follows_its_items(self):
        first = make_session(days=-2, booked=1)
        second = make_session(days=-1, booked=1)
        booking = Booking.objects.create(user=self.buyer)
        item_a = BookingItem.objects.create(booking=booking, session=first, price=first.price)
        item_b = BookingItem.objects.create(booking=booking, session=second, price=second.price)

        complete_item(item_a)
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.NEW)

        cancel_item(item_b)
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.DONE)


class ManagerTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_demo", stdout=StringIO())
        cls.customer = User.objects.get(username="client")

    def login_manager(self):
        self.assertTrue(self.client.login(username="manager", password="demo-manager-123"))

    def test_seed_demo_is_idempotent(self):
        def counts():
            return (User.objects.count(), Session.objects.count(), Exercise.objects.count())

        before = counts()
        call_command("seed_demo", stdout=StringIO())
        self.assertEqual(before, counts())

    def test_manager_is_staff_but_not_superuser(self):
        manager = User.objects.get(username="manager")
        self.assertTrue(manager.is_staff)
        self.assertFalse(manager.is_superuser)
        self.assertTrue(manager.groups.filter(name="Менеджеры").exists())

    def test_manager_sees_bookings_but_not_users(self):
        self.login_manager()
        bookings = self.client.get(reverse("admin:orders_booking_changelist"))
        users = self.client.get(reverse("admin:accounts_user_changelist"))
        self.assertEqual(bookings.status_code, 200)
        self.assertEqual(users.status_code, 403)

    def test_customer_cannot_open_admin(self):
        self.client.force_login(self.customer)
        response = self.client.get(reverse("admin:index"))
        self.assertEqual(response.status_code, 302)
        self.assertTrue(response.url.startswith(reverse("admin:login")))

    def test_manager_cancels_booking_with_action(self):
        session = make_session()
        booking = create_booking(self.customer, [session.pk])
        self.login_manager()
        self.client.post(
            reverse("admin:orders_booking_changelist"),
            {"action": "cancel", "_selected_action": [booking.pk]},
            follow=True,
        )

        booking.refresh_from_db()
        session.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.CANCELLED)
        self.assertEqual(session.booked, 0)

    def test_manager_cannot_mark_future_booking_done(self):
        session = make_session()
        booking = create_booking(self.customer, [session.pk])
        self.login_manager()
        self.client.post(
            reverse("admin:orders_booking_changelist"),
            {"action": "mark_done", "_selected_action": [booking.pk]},
            follow=True,
        )

        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.NEW)