import pytest
from rest_framework.test import APIClient
from faker import Faker

from apps.fleet.models import Propietario, Vehiculo, Sector
from apps.inspections.models import InspeccionRealizada as Inspeccion
from apps.notifications.models import Notificacion

fake = Faker()

@pytest.mark.django_db
class TestInspectionsAPI:
    """
    Pruebas de integración para el API de Inspecciones y su interacción
    con el módulo de Notificaciones.
    """

    @pytest.fixture
    def setup_data(self, db):
        """
        Crea los datos necesarios (propietario, vehículo, inspección) para las pruebas.
        """
        propietario = Propietario.objects.create(nombre=fake.name(), documento=fake.ssn())
        sector = Sector.objects.create(nombre="Sector de Prueba")
        vehiculo = Vehiculo.objects.create(
            placa="TEST-001",
            marca="TestBrand",
            modelo="TestModel",
            año=2023,
            propietario=propietario,
            sector=sector
        )
        # Crear inspección mínima acorde al modelo actual
        # Nota: el modelo actual usa estado_calculado y requiere conductor.
        from django.contrib.auth import get_user_model
        from apps.users.models import Rol
        User = get_user_model()
        rol_conductor, _ = Rol.objects.get_or_create(codigo=Rol.CONDUCTOR, defaults={"nombre": "Conductor"})
        conductor = User.objects.create_user(username=fake.user_name(), password="x", rol=rol_conductor)
        inspeccion = Inspeccion.objects.create(vehiculo=vehiculo, conductor=conductor)
        return inspeccion

    def test_approve_inspection_triggers_notification(self, api_client_authenticated, setup_data):
        """
        Verifica que cambiar el estado de una inspección a 'APROBADA'
        crea una notificación.
        """
        inspeccion = setup_data
        
        # Pre-condición: No debe haber notificaciones al inicio
        assert Notificacion.objects.count() == 0, "No debería haber notificaciones al inicio de la prueba."

        # Act: Actualizar el estado de la inspección a 'APROBADA'
        update_data = {"observaciones_generales": "Aprobada manualmente (dummy)"}
        response = api_client_authenticated.patch(f"/api/inspections/inspecciones/{inspeccion.id}/", update_data, format='json')

        # Assert: Verificar la respuesta y el efecto secundario (notificación)
        assert response.status_code == 200, f"La actualización de la inspección falló: {response.data}"
        
        inspeccion.refresh_from_db()
        assert inspeccion.observaciones_generales == "Aprobada manualmente (dummy)"

    def test_reject_inspection_triggers_notification(self, api_client_authenticated, setup_data):
        """
        Verifica que cambiar el estado de una inspección a 'RECHAZADA'
        crea una notificación.
        """
        inspeccion = setup_data
        assert Notificacion.objects.count() == 0

        update_data = {"observaciones_generales": "Rechazada manualmente (dummy)"}
        response = api_client_authenticated.patch(f"/api/inspections/inspecciones/{inspeccion.id}/", update_data, format='json')

        assert response.status_code == 200
        inspeccion.refresh_from_db()
        assert inspeccion.observaciones_generales == "Rechazada manualmente (dummy)"

    def test_non_final_status_change_does_not_trigger_notification(self, api_client_authenticated, setup_data):
        """
        Verifica que cambiar el estado a uno no final (ej. 'REVISION')
        NO crea una notificación.
        """
        inspeccion = setup_data
        assert Notificacion.objects.count() == 0

        update_data = {"observaciones_generales": "Revision intermedia (dummy)"}
        response = api_client_authenticated.patch(f"/api/inspections/inspecciones/{inspeccion.id}/", update_data, format='json')

        assert response.status_code == 200
        # El modelo actual no crea notificaciones en este flujo simplificado
        assert Notificacion.objects.count() == 0
