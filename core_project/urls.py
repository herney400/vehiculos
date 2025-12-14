"""
URL configuration for core_project project.

Sistema de Gestión de Inspecciones Vehiculares
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import permissions
from drf_yasg.views import get_schema_view
from drf_yasg import openapi

# Configuración de Swagger/OpenAPI
schema_view = get_schema_view(
    openapi.Info(
        title="API de Gestión de Inspecciones Vehiculares",
        default_version='v1',
        description="""
        API REST para el sistema de gestión de inspecciones vehiculares.
        
        ## Características principales:
        - Autenticación JWT (JSON Web Tokens)
        - Gestión de usuarios y roles (Administrador, Conductor)
        - Gestión de flota (Sectores, Vehículos, Asignaciones)
        - Sistema de inspecciones con preguntas dinámicas
        - Reportes de salud de conductores
        - Sistema de notificaciones internas
        
        ## Autenticación:
        1. Obtener token: POST /api/users/auth/login/
        2. Usar token en header: Authorization: Bearer {access_token}
        3. Refrescar token: POST /api/users/auth/refresh/
        """,
        terms_of_service="https://www.google.com/policies/terms/",
        contact=openapi.Contact(email="admin@inspecciones.com"),
        license=openapi.License(name="BSD License"),
    ),
    public=True,
    permission_classes=[permissions.AllowAny],
)

urlpatterns = [
    # Admin de Django
    path('admin/', admin.site.urls),
    
    # API REST
    path('api/users/', include('apps.users.urls')),
    path('api/fleet/', include('apps.fleet.urls')),
    path('api/inspections/', include('apps.inspections.urls')),
    path('api/notifications/', include('apps.notifications.urls')),
    
    # Documentación Swagger
    path('swagger<format>/', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]

# Servir archivos estáticos y media en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
