from django.test import TestCase
from apps.users.models import Rol, Usuario
from apps.fleet.models import Sector, Vehiculo, AsignacionVehiculo


class SectorModelTest(TestCase):
    """
    Tests para el modelo Sector
    """
    
    def setUp(self):
        """Preparar datos de prueba"""
        self.sector = Sector.objects.create(
            nombre='Zona Norte',
            codigo='ZN',
            descripcion='Sector de operaciones del norte'
        )
    
    def test_sector_creation(self):
        """Verificar que el sector se crea correctamente"""
        self.assertEqual(Sector.objects.count(), 1)
        self.assertEqual(self.sector.nombre, 'Zona Norte')
        self.assertEqual(self.sector.codigo, 'ZN')
    
    def test_sector_str(self):
        """Verificar el método __str__"""
        self.assertEqual(str(self.sector), 'Zona Norte')
    
    def test_sector_activo_default(self):
        """Verificar que el campo activo es True por defecto"""
        self.assertTrue(self.sector.activo)


class VehiculoModelTest(TestCase):
    """
    Tests para el modelo Vehiculo
    """
    
    def setUp(self):
        """Preparar datos de prueba"""
        self.sector = Sector.objects.create(
            nombre='Zona Sur',
            codigo='ZS'
        )
        
        self.vehiculo = Vehiculo.objects.create(
            placa='ABC-123',
            marca='Toyota',
            modelo='Hilux',
            año=2022,
            sector=self.sector,
            color='Blanco'
        )
    
    def test_vehiculo_creation(self):
        """Verificar que el vehículo se crea correctamente"""
        self.assertEqual(Vehiculo.objects.count(), 1)
        self.assertEqual(self.vehiculo.placa, 'ABC-123')
        self.assertEqual(self.vehiculo.marca, 'Toyota')
    
    def test_vehiculo_str(self):
        """Verificar el método __str__"""
        self.assertEqual(str(self.vehiculo), 'ABC-123 - Toyota Hilux')
    
    def test_vehiculo_estado_default(self):
        """Verificar que el estado por defecto es OPERATIVO"""
        self.assertEqual(self.vehiculo.estado_operativo, Vehiculo.ESTADO_OPERATIVO)
        self.assertTrue(self.vehiculo.es_operativo)
    
    def test_vehiculo_sector_relationship(self):
        """Verificar la relación con Sector"""
        self.assertEqual(self.vehiculo.sector, self.sector)
        self.assertEqual(self.sector.vehiculos.count(), 1)


class AsignacionVehiculoModelTest(TestCase):
    """
    Tests para el modelo AsignacionVehiculo
    """
    
    def setUp(self):
        """Preparar datos de prueba"""
        # Crear rol conductor
        self.rol_conductor = Rol.objects.create(
            codigo='CONDUCTOR',
            nombre='Conductor'
        )
        
        # Crear conductor
        self.conductor = Usuario.objects.create_user(
            username='conductor1',
            password='test123',
            email='conductor1@test.com',
            rol=self.rol_conductor,
            first_name='Juan',
            last_name='Pérez'
        )
        
        # Crear sector y vehículo
        self.sector = Sector.objects.create(nombre='Zona Centro', codigo='ZC')
        self.vehiculo = Vehiculo.objects.create(
            placa='XYZ-789',
            marca='Chevrolet',
            modelo='D-Max',
            año=2021,
            sector=self.sector
        )
        
        # Crear asignación
        self.asignacion = AsignacionVehiculo.objects.create(
            conductor=self.conductor,
            vehiculo=self.vehiculo
        )
    
    def test_asignacion_creation(self):
        """Verificar que la asignación se crea correctamente"""
        self.assertEqual(AsignacionVehiculo.objects.count(), 1)
        self.assertEqual(self.asignacion.conductor, self.conductor)
        self.assertEqual(self.asignacion.vehiculo, self.vehiculo)
    
    def test_asignacion_str(self):
        """Verificar el método __str__"""
        self.assertEqual(str(self.asignacion), 'Juan Pérez → XYZ-789')
    
    def test_asignacion_activa_default(self):
        """Verificar que la asignación es activa por defecto"""
        self.assertTrue(self.asignacion.activo)
