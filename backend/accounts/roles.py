from schedule.models import Trainer

MANAGER_GROUP = "Менеджеры"
TRAINER_GROUP = "Тренеры"


def is_manager(user):
    """Менеджер или администратор."""
    return user.is_authenticated and (
        user.is_superuser or user.groups.filter(name=MANAGER_GROUP).exists()
    )


def is_trainer(user):
    return user.is_authenticated and user.groups.filter(name=TRAINER_GROUP).exists()


def get_trainer(user):
    """Профиль тренера, если пользователь состоит в группе «Тренеры» и профиль активен."""
    if not is_trainer(user):
        return None
    return Trainer.objects.filter(user=user, is_active=True).first()
