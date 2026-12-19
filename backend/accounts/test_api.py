from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from .models import User
from .roles import MANAGER_GROUP, TRAINER_GROUP

PASSWORD = "test-pass-123"


class AuthApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user("anna", password=PASSWORD, first_name="Анна")

    def login(self, username="anna"):
        response = self.client.post("/api/auth/token/", {"username": username, "password": PASSWORD})
        self.assertEqual(response.status_code, 200)
        return response.data

    def test_token_and_me(self):
        tokens = self.login()
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["username"], "anna")
        self.assertFalse(me.data["is_manager"])
        self.assertFalse(me.data["is_trainer"])

    def test_wrong_password_is_401(self):
        response = self.client.post("/api/auth/token/", {"username": "anna", "password": "wrong"})
        self.assertEqual(response.status_code, 401)

    def test_me_requires_authentication(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_refresh_returns_new_access(self):
        tokens = self.login()
        response = self.client.post("/api/auth/token/refresh/", {"refresh": tokens["refresh"]})
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_register_validates_password(self):
        response = self.client.post(
            "/api/auth/register/",
            {"username": "ivan", "first_name": "Иван", "last_name": "Петров", "password": "123"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("password", response.data)

    def test_register_requires_names(self):
        response = self.client.post("/api/auth/register/", {"username": "ivan", "password": "good-pass-987"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("first_name", response.data)
        self.assertIn("last_name", response.data)

    def test_register_creates_user_with_hashed_password(self):
        response = self.client.post(
            "/api/auth/register/",
            {"username": "ivan", "first_name": "Иван", "last_name": "Петров", "password": "good-pass-987"},
        )
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)
        self.assertTrue(User.objects.get(username="ivan").check_password("good-pass-987"))

    def test_me_patch_changes_name_but_not_username(self):
        self.client.force_authenticate(self.user)
        response = self.client.patch("/api/auth/me/", {"first_name": "Аня", "username": "hacker"})
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "Аня")
        self.assertEqual(self.user.username, "anna")

    def test_me_returns_roles(self):
        manager = User.objects.create_user("boris", password=PASSWORD)
        manager.groups.add(Group.objects.create(name=MANAGER_GROUP))
        trainer = User.objects.create_user("igor", password=PASSWORD)
        trainer.groups.add(Group.objects.create(name=TRAINER_GROUP))

        self.client.force_authenticate(manager)
        self.assertTrue(self.client.get("/api/auth/me/").data["is_manager"])
        self.client.force_authenticate(trainer)
        self.assertTrue(self.client.get("/api/auth/me/").data["is_trainer"])
