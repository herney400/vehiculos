from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificacionViewSet

# Router para las vistas de DRF
router = DefaultRouter()
router.register(r'notificaciones', NotificacionViewSet, basename='notificacion')

urlpatterns = [
    path('', include(router.urls)),
]
