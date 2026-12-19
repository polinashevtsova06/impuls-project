from django.contrib.auth.models import Group, Permission
from django.core.management import call_command
from django.core.management.base import BaseCommand

from accounts.models import User
from accounts.roles import MANAGER_GROUP, TRAINER_GROUP
from schedule.models import Trainer

# (приложение, код права): что разрешено менеджеру в панели управления
MANAGER_PERMISSIONS = [
    ("orders", "view_booking"),
    ("orders", "change_booking"),
    ("orders", "view_bookingitem"),
    ("schedule", "view_session"),
    ("schedule", "change_session"),
    ("catalog", "view_exercise"),
    ("catalog", "change_exercise"),
    ("catalog", "view_consultationrequest"),
    ("catalog", "change_consultationrequest"),
]

# логин, пароль, имя, фамилия, сотрудник?, группа, имя профиля тренера
DEMO_USERS = [
    ("client", "demo-client-123", "Анна", "Смирнова", False, None, None),
    ("manager", "demo-manager-123", "Борис", "Иванов", True, MANAGER_GROUP, None),
    ("trainer1", "demo-trainer-123", "Игорь", "Орлов", False, TRAINER_GROUP, "Тренер 1"),
    ("trainer2", "demo-trainer-123", "Мария", "Власова", False, TRAINER_GROUP, "Тренер 2"),
]


class Command(BaseCommand):
    help = "Создает демонстрационные данные: каталог, расписание, группы и пользователей"

    def handle(self, *args, **options):
        call_command("seed_catalog", stdout=self.stdout)
        call_command("seed_schedule", stdout=self.stdout)

        manager_group, _ = Group.objects.get_or_create(name=MANAGER_GROUP)
        manager_group.permissions.set(
            [
                Permission.objects.get(content_type__app_label=app, codename=codename)
                for app, codename in MANAGER_PERMISSIONS
            ]
        )
        trainer_group, _ = Group.objects.get_or_create(name=TRAINER_GROUP)
        groups = {MANAGER_GROUP: manager_group, TRAINER_GROUP: trainer_group}

        for username, password, first_name, last_name, is_staff, group_name, trainer_name in DEMO_USERS:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "first_name": first_name,
                    "last_name": last_name,
                    "is_staff": is_staff,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            if group_name:
                user.groups.add(groups[group_name])
            if trainer_name:
                Trainer.objects.filter(name=trainer_name, user__isnull=True).update(user=user)

        self.stdout.write(
            self.style.SUCCESS(
                "Демо-данные готовы. Логины: client, manager, trainer1, trainer2 (пароли в README)."
            )
        )
