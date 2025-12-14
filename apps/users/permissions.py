from rest_framework import permissions
from .models import Rol


class IsAdmin(permissions.BasePermission):
    """
    Permiso personalizado: Solo usuarios con rol Administrador
    """
    message = "Solo los administradores tienen acceso a este recurso."
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'rol') and
            request.user.rol.codigo == Rol.ADMIN
        )


class IsConductor(permissions.BasePermission):
    """
    Permiso personalizado: Solo usuarios con rol Conductor
    """
    message = "Solo los conductores tienen acceso a este recurso."
    
    def has_permission(self, request, view):
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'rol') and
            request.user.rol.codigo == Rol.CONDUCTOR
        )


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Permiso personalizado: Admin puede todo, otros solo lectura
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        
        return (
            request.user and 
            request.user.is_authenticated and 
            hasattr(request.user, 'rol') and
            request.user.rol.codigo == Rol.ADMIN
        )












