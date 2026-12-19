from decimal import Decimal
from unittest.mock import PropertyMock, patch

from rest_framework.test import APITestCase

from accounts.models import User
from schedule.models import Session
from schedule.testing import make_session

from .models import Booking, BookingItem


class BookingApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.buyer = User.objects.create_user("anna", password="test-pass-123")
        cls.other = User.objects.create_user("boris", password="test-pass-123")

    def book(self, *sessions, **extra):
        data = {"session_ids": [session.pk for session in sessions], **extra}
        return self.client.post("/api/bookings/", data, format="json")

    def test_bookings_require_authentication(self):
        self.assertEqual(self.client.get("/api/bookings/").status_code, 401)
        self.assertEqual(self.book(make_session()).status_code, 401)

    def test_price_comes_from_database_and_place_is_taken(self):
        session = make_session(price="600")
        self.client.force_authenticate(self.buyer)
        response = self.book(session, price=1, total=1, status="done")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total"], 600)
        self.assertEqual(response.data["status"], "new")
        self.assertEqual(response.data["items"][0]["price"], 600)
        session.refresh_from_db()
        self.assertEqual(session.booked, 1)

    def test_booking_with_two_sessions_sums_prices(self):
        first = make_session(days=1, price="600")
        second = make_session(days=2, price="700")
        self.client.force_authenticate(self.buyer)
        response = self.book(first, second)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total"], 1300)

    def test_full_session_returns_400_and_creates_nothing(self):
        session = make_session(capacity=1)
        Session.objects.filter(pk=session.pk).update(booked=1)
        self.client.force_authenticate(self.buyer)
        response = self.book(session)
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.data)
        self.assertFalse(Booking.objects.exists())

    def test_failure_in_the_middle_rolls_back_everything(self):
        first = make_session(days=1)
        second = make_session(days=2, capacity=1)
        Session.objects.filter(pk=second.pk).update(booked=1)
        self.client.force_authenticate(self.buyer)
        with patch.object(Session, "places_left", new_callable=PropertyMock, return_value=1):
            response = self.book(first, second)
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Booking.objects.exists())
        first.refresh_from_db()
        self.assertEqual(first.booked, 0)

    def test_past_session_cannot_be_booked(self):
        session = make_session(days=-1)
        self.client.force_authenticate(self.buyer)
        self.assertEqual(self.book(session).status_code, 400)
        self.assertFalse(Booking.objects.exists())

    def test_same_session_cannot_be_booked_twice(self):
        session = make_session()
        self.client.force_authenticate(self.buyer)
        self.assertEqual(self.book(session).status_code, 201)
        self.assertEqual(self.book(session).status_code, 400)
        self.assertEqual(Booking.objects.count(), 1)

    def test_invalid_payload_returns_400(self):
        session = make_session()
        self.client.force_authenticate(self.buyer)
        empty = self.book()
        repeated = self.client.post(
            "/api/bookings/", {"session_ids": [session.pk, session.pk]}, format="json"
        )
        missing = self.client.post("/api/bookings/", {"session_ids": [999999]}, format="json")
        self.assertEqual(empty.status_code, 400)
        self.assertIn("session_ids", empty.data)
        self.assertEqual(repeated.status_code, 400)
        self.assertEqual(missing.status_code, 400)

    def test_user_sees_only_own_bookings(self):
        self.client.force_authenticate(self.buyer)
        booking_id = self.book(make_session()).data["id"]
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get("/api/bookings/").data, [])
        self.assertEqual(self.client.get(f"/api/bookings/{booking_id}/").status_code, 404)
        self.assertEqual(self.client.post(f"/api/bookings/{booking_id}/cancel/").status_code, 404)

    def test_cancel_returns_places(self):
        session = make_session()
        self.client.force_authenticate(self.buyer)
        booking_id = self.book(session).data["id"]
        response = self.client.post(f"/api/bookings/{booking_id}/cancel/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "cancelled")
        self.assertEqual(response.data["items"][0]["status"], "cancelled")
        session.refresh_from_db()
        self.assertEqual(session.booked, 0)

    def test_cancel_twice_returns_400(self):
        self.client.force_authenticate(self.buyer)
        booking_id = self.book(make_session()).data["id"]
        self.client.post(f"/api/bookings/{booking_id}/cancel/")
        response = self.client.post(f"/api/bookings/{booking_id}/cancel/")
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.data)

    def test_started_booking_cannot_be_cancelled(self):
        session = make_session(days=-1, booked=1)
        booking = Booking.objects.create(user=self.buyer)
        BookingItem.objects.create(booking=booking, session=session, price=Decimal("600"))
        self.client.force_authenticate(self.buyer)
        response = self.client.post(f"/api/bookings/{booking.pk}/cancel/")
        self.assertEqual(response.status_code, 400)
        booking.refresh_from_db()
        session.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.NEW)
        self.assertEqual(session.booked, 1)
