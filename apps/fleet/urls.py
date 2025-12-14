from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PropietarioViewSet, SectorViewSet, VehiculoViewSet, AsignacionVehiculoViewSet

# Router para las vistas de DRF
router = DefaultRouter()
router.register(r'propietarios', PropietarioViewSet, basename='propietario')
router.register(r'sectores', SectorViewSet, basename='sector')
router.register(r'vehiculos', VehiculoViewSet, basename='vehiculo')
router.register(r'asignaciones', AsignacionVehiculoViewSet, basename='asignacion')

urlpatterns = [
    path('', include(router.urls)),
]
