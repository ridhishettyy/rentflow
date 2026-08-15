from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    message = "Only property owners can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "OWNER"
        )


class IsManager(BasePermission):
    message = "Only property managers can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "MANAGER"
        )


class IsTenant(BasePermission):
    message = "Only tenants can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "TENANT"
        )


class IsMaintenance(BasePermission):
    message = "Only maintenance staff can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "MAINTENANCE"
        )

from rest_framework.permissions import BasePermission


class IsManager(BasePermission):
    """
    Allows access only to authenticated users
    with the MANAGER role.
    """

    message = "Only property managers can perform this action."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "MANAGER"
        )