from django.test import TestCase
from django.core.exceptions import ValidationError
from apps.users.models import Rol, Usuario
from apps.fleet.models import Sector, Vehiculo
from apps.inspections.models import (
    TipoRespuesta, NivelRiesgo, GrupoTipo,
    Pregunta, ReporteSalud, InspeccionRealizada, Respuesta
)


class TipoRespuestaModelTest(TestCase):
    """Tests para el modelo TipoRespuesta"""
    
    def setUp(self):
        self.tipo = TipoRespuesta.objects.create(
            codigo='SI_NO',
            nombre='Sí/No',
            descripcion='Respuesta binaria'
        )
    
    def test_tipo_respuesta_creation(self):
        self.assertEqual(TipoRespuesta.objects.count(), 1)
        self.assertEqual(str(self.tipo), 'Sí/No')


class NivelRiesgoModelTest(TestCase):
    """Tests para el modelo NivelRiesgo"""
    
    def setUp(self):
        self.nivel_alto = NivelRiesgo.objects.create(
            codigo='ALTO',
            nombre='Alto',
            bloquea_operacion=True,
            color='#FF0000',
            orden=1
        )
    
    def test_nivel_riesgo_creation(self):
        self.assertEqual(NivelRiesgo.objects.count(), 1)
        self.assertTrue(self.nivel_alto.bloquea_operacion)
        self.assertEqual(str(self.nivel_alto), 'Alto')


class GrupoTipoModelTest(TestCase):
    """Tests para el modelo GrupoTipo"""
    
    def setUp(self):
        self.grupo = GrupoTipo.objects.create(
            nombre='Frenos',
            descripcion='Sistema de frenado',
            orden=1
        )
    
    def test_grupo_tipo_creation(self):
        self.assertEqual(GrupoTipo.objects.count(), 1)
        self.assertEqual(str(self.grupo), 'Frenos')


class PreguntaModelTest(TestCase):
    """Tests para el modelo Pregunta"""
    
    def setUp(self):
        # Crear datos necesarios
        self.tipo_si_no = TipoRespuesta.objects.create(
            codigo='SI_NO',
            nombre='Sí/No'
        )
        self.nivel_alto = NivelRiesgo.objects.create(
            codigo='ALTO',
            nombre='Alto',
            bloquea_operacion=True
        )
        self.grupo_frenos = GrupoTipo.objects.create(
            nombre='Frenos',
            orden=1
        )
    
    def test_pregunta_vehiculo_creation(self):
        """Test crear pregunta de vehículo"""
        pregunta = Pregunta.objects.create(
            texto='¿Funcionan los frenos?',
            ambito=Pregunta.AMBITO_VEHICULO,
            tipo_respuesta=self.tipo_si_no,
            nivel_riesgo=self.nivel_alto,
            grupo_tipo=self.grupo_frenos
        )
        self.assertEqual(Pregunta.objects.count(), 1)
        self.assertTrue(pregunta.es_critica)
    
    def test_pregunta_salud_creation(self):
        """Test crear pregunta de salud"""
        pregunta = Pregunta.objects.create(
            texto='¿Tienes síntomas?',
            ambito=Pregunta.AMBITO_SALUD,
            tipo_respuesta=self.tipo_si_no,
            nivel_riesgo=self.nivel_alto
        )
        self.assertEqual(Pregunta.objects.count(), 1)
        self.assertIsNone(pregunta.grupo_tipo)
    
    def test_pregunta_vehiculo_sin_grupo_falla(self):
        """Test que pregunta de vehículo sin grupo falla validación"""
        with self.assertRaises(ValidationError):
            pregunta = Pregunta(
                texto='¿Funcionan los frenos?',
                ambito=Pregunta.AMBITO_VEHICULO,
                tipo_respuesta=self.tipo_si_no,
                nivel_riesgo=self.nivel_alto
                # Sin grupo_tipo - debe fallar
            )
            pregunta.save()
