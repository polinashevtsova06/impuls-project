from rest_framework.test import APITestCase

from .models import ConsultationRequest, Exercise, Service


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.gym = Service.objects.create(name="Тренажерный зал", slug="gym")
        cls.pool = Service.objects.create(name="Бассейн", slug="pool")
        cls.press = Exercise.objects.create(
            service=cls.gym, name="Жим штанги лёжа", slug="press",
            muscle_group="chest", difficulty="intermediate", duration_min=20,
        )
        cls.crunch = Exercise.objects.create(
            service=cls.gym, name="Скручивания", slug="crunch",
            muscle_group="abs", difficulty="beginner", duration_min=10,
        )
        cls.swim = Exercise.objects.create(
            service=cls.pool, name="Плавание кролем", slug="swim",
            muscle_group="full_body", difficulty="advanced", duration_min=40,
        )
        cls.hidden = Exercise.objects.create(
            service=cls.gym, name="Скрытое", slug="hidden", duration_min=5, is_active=False,
        )

    def names(self, response):
        return [item["name"] for item in response.data["results"]]

    def test_catalog_is_public_and_hides_inactive(self):
        response = self.client.get("/api/catalog/exercises/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 3)
        self.assertNotIn("Скрытое", self.names(response))

    def test_services_are_public(self):
        response = self.client.get("/api/catalog/services/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_search_is_case_insensitive_for_cyrillic(self):
        response = self.client.get("/api/catalog/exercises/", {"search": "ЖИМ ШТАНГИ"})
        self.assertEqual(self.names(response), ["Жим штанги лёжа"])

    def test_filters_by_service_muscle_and_difficulty(self):
        by_service = self.client.get("/api/catalog/exercises/", {"service": "pool"})
        by_muscle = self.client.get("/api/catalog/exercises/", {"muscle": "abs"})
        by_level = self.client.get("/api/catalog/exercises/", {"difficulty": "advanced"})
        self.assertEqual(self.names(by_service), ["Плавание кролем"])
        self.assertEqual(self.names(by_muscle), ["Скручивания"])
        self.assertEqual(self.names(by_level), ["Плавание кролем"])

    def test_ordering_and_invalid_ordering(self):
        short = self.client.get("/api/catalog/exercises/", {"ordering": "duration"})
        long = self.client.get("/api/catalog/exercises/", {"ordering": "-duration"})
        junk = self.client.get("/api/catalog/exercises/", {"ordering": "password; drop"})
        self.assertEqual(self.names(short)[0], "Скручивания")
        self.assertEqual(self.names(long)[0], "Плавание кролем")
        self.assertEqual(junk.status_code, 200)

    def test_pagination_by_eight(self):
        for number in range(9):
            Exercise.objects.create(
                service=self.gym, name=f"Упражнение {number}", slug=f"extra-{number}", duration_min=15,
            )
        first = self.client.get("/api/catalog/exercises/")
        second = self.client.get("/api/catalog/exercises/", {"page": 2})
        beyond = self.client.get("/api/catalog/exercises/", {"page": 9})
        self.assertEqual(len(first.data["results"]), 8)
        self.assertEqual(len(second.data["results"]), 4)
        self.assertEqual(beyond.status_code, 404)

    def test_hidden_exercise_is_404(self):
        self.assertEqual(self.client.get(f"/api/catalog/exercises/{self.hidden.pk}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/catalog/exercises/{self.press.pk}/").status_code, 200)

    def test_consultation_is_saved_with_at_sign(self):
        response = self.client.post(
            "/api/catalog/consult/",
            {"last_name": "Смирнова", "first_name": "Анна", "telegram": "impuls_club", "service": self.gym.pk},
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(ConsultationRequest.objects.get().telegram, "@impuls_club")

    def test_consultation_rejects_bad_telegram(self):
        response = self.client.post(
            "/api/catalog/consult/",
            {"last_name": "Смирнова", "first_name": "Анна", "telegram": "ab", "service": self.gym.pk},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("telegram", response.data)
        self.assertFalse(ConsultationRequest.objects.exists())

    def test_cors_allows_only_known_origin(self):
        allowed = self.client.get("/api/catalog/services/", HTTP_ORIGIN="http://localhost:5173")
        foreign = self.client.get("/api/catalog/services/", HTTP_ORIGIN="http://evil.example")
        self.assertEqual(allowed["Access-Control-Allow-Origin"], "http://localhost:5173")
        self.assertNotIn("Access-Control-Allow-Origin", foreign)

    def test_cors_allows_expo_web_origin(self):
        response = self.client.get("/api/catalog/services/", HTTP_ORIGIN="http://localhost:8081")
        self.assertEqual(response["Access-Control-Allow-Origin"], "http://localhost:8081")
