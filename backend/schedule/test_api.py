from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Trainer
from .testing import make_session


class ScheduleApiTests(APITestCase):
    def ids(self, response):
        return [item["id"] for item in response.data]

    def test_schedule_is_public_and_shows_only_future_active(self):
        future = make_session(days=1)
        make_session(days=-1)
        make_session(days=2, is_active=False)
        response = self.client.get("/api/schedule/sessions/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.ids(response), [future.pk])
        self.assertEqual(response.data[0]["places_left"], 5)

    def test_filter_by_trainer_and_ignores_garbage(self):
        other = Trainer.objects.create(name="Тренер 2")
        first = make_session(days=1)
        second = make_session(days=2, trainer=other)
        by_trainer = self.client.get("/api/schedule/sessions/", {"trainer": other.pk})
        garbage = self.client.get("/api/schedule/sessions/", {"trainer": "abc", "month": "zzz"})
        bad_ids = self.client.get("/api/schedule/sessions/", {"ids": "x,,9999999999999"})
        self.assertEqual(self.ids(by_trainer), [second.pk])
        self.assertEqual(sorted(self.ids(garbage)), sorted([first.pk, second.pk]))
        self.assertEqual(self.ids(bad_ids), [])

    def test_filter_by_ids_and_difficulty(self):
        first = make_session(days=1, difficulty="advanced")
        make_session(days=2)
        by_ids = self.client.get("/api/schedule/sessions/", {"ids": f"{first.pk}"})
        by_level = self.client.get("/api/schedule/sessions/", {"difficulty": "advanced"})
        self.assertEqual(self.ids(by_ids), [first.pk])
        self.assertEqual(self.ids(by_level), [first.pk])

    def test_months_lists_months_with_sessions(self):
        session = make_session(days=1)
        local = timezone.localtime(session.starts_at)
        response = self.client.get("/api/schedule/sessions/months/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["value"], f"{local.year}-{local.month:02d}")

    def test_month_filter(self):
        session = make_session(days=1)
        local = timezone.localtime(session.starts_at)
        same = self.client.get("/api/schedule/sessions/", {"month": f"{local.year}-{local.month:02d}"})
        other = self.client.get("/api/schedule/sessions/", {"month": f"{local.year + 1}-01"})
        self.assertEqual(self.ids(same), [session.pk])
        self.assertEqual(self.ids(other), [])
