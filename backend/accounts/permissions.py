from rest_framework.permissions import BasePermission

from .roles import is_manager


class IsManager(BasePermission):
    """Доступ только для группы «Менеджеры» и администраторов."""

    message = "Доступно только менеджерам."

    def has_permission(self, request, view):
        return is_manager(request.user)
