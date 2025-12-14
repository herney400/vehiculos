from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Rol, Usuario


@admin.register(Rol)
class RolAdmin(admin.ModelAdmin):
    """
    Administración de Roles
    """
    list_display = ('codigo', 'nombre', 'activo', 'fecha_creacion')
    list_filter = ('activo', 'codigo')
    search_fields = ('nombre', 'codigo', 'descripcion')
    readonly_fields = ('fecha_creacion', 'fecha_modificacion')
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('codigo', 'nombre', 'descripcion')
        }),
        ('Estado', {
            'fields': ('activo',)
        }),
        ('Metadatos', {
            'fields': ('fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Usuario)
class UsuarioAdmin(BaseUserAdmin):
    """
    Administración de Usuarios
    Extiende UserAdmin de Django para incluir campos personalizados
    """
    list_display = (
        'username', 
        'email', 
        'first_name', 
        'last_name', 
        'rol', 
        'activo', 
        'is_staff',
        'date_joined'
    )
    list_filter = ('rol', 'activo', 'is_staff', 'is_superuser', 'date_joined')
    search_fields = ('username', 'first_name', 'last_name', 'email', 'documento_identidad')
    
    fieldsets = (
        ('Credenciales', {
            'fields': ('username', 'password')
        }),
        ('Información Personal', {
            'fields': ('first_name', 'last_name', 'email', 'telefono', 'documento_identidad')
        }),
        ('Permisos y Rol', {
            'fields': ('rol', 'activo', 'is_staff', 'is_superuser', 'groups', 'user_permissions')
        }),
        ('Fechas Importantes', {
            'fields': ('last_login', 'date_joined', 'fecha_creacion', 'fecha_modificacion'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        ('Crear Usuario', {
            'classes': ('wide',),
            'fields': ('username', 'password1', 'password2', 'rol', 'email', 'first_name', 'last_name')
        }),
    )
    
    readonly_fields = ('last_login', 'date_joined', 'fecha_creacion', 'fecha_modificacion')
    
    def get_queryset(self, request):
        """Optimiza las consultas incluyendo el rol"""
        qs = super().get_queryset(request)
        return qs.select_related('rol')












