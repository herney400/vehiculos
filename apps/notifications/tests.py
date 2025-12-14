from django.test import TestCase
from apps.users.models import Rol, Usuario
from apps.fleet.models import Sector, Vehiculo
from apps.inspections.models import InspeccionRealizada, ReporteSalud
from .models import Notificacion


class NotificacionModelTest(TestCase):
    """Tests para el modelo Notificacion"""
    
    def setUp(self):
        # Crear admin
        rol_admin = Rol.objects.create(codigo='ADMIN', nombre='Administrador')
        self.admin = Usuario.objects.create_user(
            username='admin',
            password='admin123',
            rol=rol_admin,
            first_name='Admin',
            last_name='Sistema'
        )
        
        # Crear conductor
        rol_conductor = Rol.objects.create(codigo='CONDUCTOR', nombre='Conductor')
        self.conductor = Usuario.objects.create_user(
            username='conductor1',
            password='test123',
            rol=rol_conductor
        )
        
        # Crear vehículo
        sector = Sector.objects.create(nombre='Zona Norte')
        self.vehiculo = Vehiculo.objects.create(
            placa='ABC-123',
            marca='Toyota',
            modelo='Hilux',
            año=2022,
            sector=sector
        )
    
    def test_notificacion_creation(self):
        """Test crear notificación básica"""
        notificacion = Notificacion.objects.create(
            tipo=Notificacion.TIPO_SISTEMA,
            titulo='Prueba de notificación',
            mensaje='Este es un mensaje de prueba',
            prioridad=Notificacion.PRIORIDAD_BAJA,
            usuario_destino=self.admin
        )
        self.assertEqual(Notificacion.objects.count(), 1)
        self.assertFalse(notificacion.leida)
        self.assertEqual(str(notificacion), '[Notificación del Sistema] Prueba de notificación - ✗ No Leída')
    
    def test_notificacion_alta_prioridad(self):
        """Test notificación de alta prioridad"""
        notificacion = Notificacion.objects.create(
            tipo=Notificacion.TIPO_VEHICULO_RIESGO_ALTO,
            titulo='Vehículo con falla crítica',
            mensaje='El vehículo ABC-123 tiene fallas críticas',
            prioridad=Notificacion.PRIORIDAD_ALTA,
            usuario_destino=self.admin,
            vehiculo_relacionado=self.vehiculo
        )
        self.assertTrue(notificacion.es_critica)
        self.assertEqual(notificacion.icono, '🚨')
    
    def test_marcar_como_leida(self):
        """Test marcar notificación como leída"""
        notificacion = Notificacion.objects.create(
            tipo=Notificacion.TIPO_SISTEMA,
            titulo='Test',
            mensaje='Mensaje de prueba',
            usuario_destino=self.admin
        )
        
        self.assertFalse(notificacion.leida)
        self.assertIsNone(notificacion.fecha_lectura)
        
        notificacion.marcar_como_leida()
        
        self.assertTrue(notificacion.leida)
        self.assertIsNotNone(notificacion.fecha_lectura)
    
    def test_notificacion_con_inspeccion(self):
        """Test notificación relacionada con inspección"""
        inspeccion = InspeccionRealizada.objects.create(
            conductor=self.conductor,
            vehiculo=self.vehiculo
        )
        
        notificacion = Notificacion.objects.create(
            tipo=Notificacion.TIPO_INSPECCION_RECHAZADA,
            titulo='Inspección rechazada',
            mensaje='La inspección fue rechazada por fallas críticas',
            prioridad=Notificacion.PRIORIDAD_ALTA,
            inspeccion_relacionada=inspeccion
        )
        
        self.assertEqual(notificacion.inspeccion_relacionada, inspeccion)
        self.assertEqual(inspeccion.notificaciones.count(), 1)
    
    def test_notificacion_salud_conductor(self):
        """Test notificación de salud del conductor"""
        reporte = ReporteSalud.objects.create(
            conductor=self.conductor,
            apto=False,
            observaciones='Mareo intenso'
        )
        
        notificacion = Notificacion.objects.create(
            tipo=Notificacion.TIPO_SALUD_CONDUCTOR,
            titulo='Conductor no apto',
            mensaje=f'{self.conductor.get_full_name()} reportó que no está apto',
            prioridad=Notificacion.PRIORIDAD_ALTA,
            reporte_salud_relacionado=reporte
        )
        
        self.assertEqual(notificacion.icono, '🏥')
        self.assertTrue(notificacion.es_critica)












