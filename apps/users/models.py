from django.db import models
from django.contrib.auth.models import AbstractUser


class Rol(models.Model):
    """
    Maestro de Roles del sistema
    Define los tipos de usuarios: Administrador, Conductor
    """
    ADMIN = 'ADMIN'
    CONDUCTOR = 'CONDUCTOR'
    
    CODIGO_CHOICES = [
        (ADMIN, 'Administrador'),
        (CONDUCTOR, 'Conductor'),
    ]
    
    codigo = models.CharField(
        max_length=20,
        choices=CODIGO_CHOICES,
        unique=True,
        help_text="Código único del rol"
    )
    nombre = models.CharField(
        max_length=50,
        help_text="Nombre descriptivo del rol"
    )
    descripcion = models.TextField(
        blank=True,
        null=True,
        help_text="Descripción detallada del rol y sus permisos"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el rol está activo en el sistema"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Rol"
        verbose_name_plural = "Roles"
        ordering = ['nombre']
    
    def __str__(self):
        return self.nombre


class Usuario(AbstractUser):
    """
    Usuario personalizado del sistema
    Extiende el modelo User de Django para agregar campos personalizados
    """
    rol = models.ForeignKey(
        Rol,
        on_delete=models.PROTECT,
        related_name='usuarios',
        help_text="Rol asignado al usuario"
    )
    telefono = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Número de teléfono del usuario"
    )
    documento_identidad = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        unique=True,
        help_text="Cédula o documento de identidad"
    )
    activo = models.BooleanField(
        default=True,
        help_text="Indica si el usuario está activo en el sistema"
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_modificacion = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"
        ordering = ['-date_joined']
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.username})"
    
    @property
    def es_admin(self):
        """Retorna True si el usuario es administrador"""
        return self.rol.codigo == Rol.ADMIN if self.rol else False
    
    @property
    def es_conductor(self):
        """Retorna True si el usuario es conductor"""
        return self.rol.codigo == Rol.CONDUCTOR if self.rol else False

