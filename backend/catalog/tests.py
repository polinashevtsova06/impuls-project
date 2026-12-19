from django.test import TestCase
from django.urls import reverse

from .models import ConsultationRequest, Exercise, Service


class CatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.service = Service.objects.create(name="Тренажерный зал", slug="gym")
        cls.press = Exercise.objects.create(
            service=cls.service,
            name="Жим штанги лёжа",
            slug="press",
            muscle_group=Exercise.MuscleGroup.CHEST,
            difficulty=Exercise.Difficulty.INTERMEDIATE,
            duration_min=20,
        )
        cls.crunch = Exercise.objects.create(
            service=cls.service,
            name="Скручивания",
            slug="crunch",
            muscle_group=Exercise.MuscleGroup.ABS,
            difficulty=Exercise.Difficulty.BEGINNER,
            duration_min=10,
        )
        cls.hidden = Exercise.objects.create(
            service=cls.service,
            name="Скрытое упражнение",
            slug="hidden",
            duration_min=5,
            is_active=False,
        )

    def test_list_shows_only_active_exercises(self):
        response = self.client.get(reverse("catalog:exercise_list"))
        self.assertContains(response, "Жим штанги лёжа")
        self.assertNotContains(response, "Скрытое упражнение")

    def test_search_ignores_case_for_cyrillic(self):
        response = self.client.get(reverse("catalog:exercise_list"), {"q": "ЖИМ ШТАНГИ"})
        self.assertContains(response, "Жим штанги лёжа")
        self.assertNotContains(response, "Скручивания")

    def test_filter_by_muscle_group(self):
        response = self.client.get(reverse("catalog:exercise_list"), {"muscle": "abs"})
        self.assertContains(response, "Скручивания")
        self.assertNotContains(response, "Жим штанги лёжа")

    def test_sorting_by_duration(self):
        response = self.client.get(reverse("catalog:exercise_list"), {"sort": "short"})
        self.assertEqual(list(response.context["page"]), [self.crunch, self.press])

    def test_garbage_in_address_does_not_break_page(self):
        response = self.client.get(
            reverse("catalog:exercise_list"),
            {"sort": "x; drop", "muscle": "zzz", "difficulty": "zzz", "page": "abc"},
        )
        self.assertEqual(response.status_code, 200)

    def test_hidden_exercise_page_is_404(self):
        hidden = self.client.get(reverse("catalog:exercise_detail", args=["hidden"]))
        visible = self.client.get(reverse("catalog:exercise_detail", args=["press"]))
        self.assertEqual(hidden.status_code, 404)
        self.assertEqual(visible.status_code, 200)


class ConsultationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.service = Service.objects.create(name="Бассейн", slug="pool")

    def send(self, telegram):
        return self.client.post(
            reverse("catalog:consult"),
            {
                "last_name": "Смирнова",
                "first_name": "Анна",
                "telegram": telegram,
                "service": self.service.pk,
            },
        )

    def test_request_is_saved_with_at_sign(self):
        response = self.send("impuls_club")
        self.assertRedirects(response, reverse("catalog:home"))
        self.assertEqual(ConsultationRequest.objects.get().telegram, "@impuls_club")

    def test_bad_telegram_is_rejected(self):
        self.send("ab")
        self.assertFalse(ConsultationRequest.objects.exists())