from .roles import MANAGER_GROUP, TRAINER_GROUP


def roles(request):
    """Флаги ролей для шапки сайта: показывать ли ссылки «Кабинет тренера», «Отчеты»."""
    user = request.user
    if not user.is_authenticated:
        return {"is_trainer": False, "is_manager": False}
    names = set(user.groups.values_list("name", flat=True))
    return {
        "is_trainer": TRAINER_GROUP in names,
        "is_manager": user.is_superuser or MANAGER_GROUP in names,
    }