from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TipoRespuestaViewSet, NivelRiesgoViewSet, GrupoTipoViewSet,
    PreguntaViewSet, ReporteSaludViewSet, InspeccionRealizadaViewSet,
    InspeccionFlowViewSet
)

# Router para las vistas de DRF
router = DefaultRouter()

# Maestros
router.register(r'tipos-respuesta', TipoRespuestaViewSet, basename='tipo-respuesta')
router.register(r'niveles-riesgo', NivelRiesgoViewSet, basename='nivel-riesgo')
router.register(r'grupos-tipo', GrupoTipoViewSet, basename='grupo-tipo')

# Preguntas
router.register(r'preguntas', PreguntaViewSet, basename='pregunta')

# Reportes de Salud
router.register(r'reportes-salud', ReporteSaludViewSet, basename='reporte-salud')

# Inspecciones
router.register(r'inspecciones', InspeccionRealizadaViewSet, basename='inspeccion')

# Flujo de inspección (para app móvil)
router.register(r'flujo', InspeccionFlowViewSet, basename='flujo-inspeccion')

urlpatterns = [
    path('', include(router.urls)),
]
