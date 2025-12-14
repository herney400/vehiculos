import pytest
from rest_framework.test import APIClient
from django.contrib.auth.models import User
from faker import Faker

from apps.fleet.models import Propietario, Vehiculo, Sector

fake = Faker()

@pytest.mark.django_db
class TestFleetAPI:
    """
    Pruebas para el API de la flota (Vehículos).
    """

    def test_get_vehiculos_unauthenticated(self):
        """
        Verifica que un cliente no autenticado no puede listar vehículos.
        """
        client = APIClient()
        response = client.get("/api/fleet/vehiculos/")
        assert response.status_code == 401, "Los usuarios no autenticados no deberían poder acceder a la flota."

    def test_create_and_list_vehiculo(self, api_client_authenticated):
        """
        Verifica que un usuario autenticado puede crear y listar vehículos.
        """
        # Crear un propietario y un sector para asociarlos al vehículo
        propietario = Propietario.objects.create(nombre=fake.name(), documento=fake.ssn())
        sector = Sector.objects.create(nombre="Sector para Test Creación")
        
        vehiculo_data = {
            "placa": "XYZ-123",
            "marca": "Toyota",
            "modelo": "Corolla",
            "año": 2023, # Añadido campo requerido
            "sector": sector.id, # Añadido campo requerido
            "propietario": propietario.id
        }
        
        # Test de Creación (POST)
        create_response = api_client_authenticated.post("/api/fleet/vehiculos/", vehiculo_data, format='json')
        assert create_response.status_code == 201, f"Falló la creación del vehículo. Error: {create_response.data}"
        assert Vehiculo.objects.filter(placa="XYZ-123").exists(), "El vehículo no fue creado en la BBDD."

        # Test de Listado (GET)
        list_response = api_client_authenticated.get("/api/fleet/vehiculos/")
        assert list_response.status_code == 200, "Falló el listado de vehículos."
        assert len(list_response.data['results']) > 0, "La lista de vehículos no debería estar vacía."
        assert list_response.data['results'][0]["placa"] == "XYZ-123", "La placa del vehículo no coincide en el listado."

    def test_retrieve_update_delete_vehiculo(self, api_client_authenticated):
        """
        Verifica el ciclo completo de obtener, actualizar y eliminar un vehículo.
        """
        propietario = Propietario.objects.create(nombre=fake.name(), documento=fake.ssn())
        sector = Sector.objects.create(nombre="Sector para Test R_U_D") # Creado sector
        vehiculo = Vehiculo.objects.create(
            placa="ABC-789",
            marca="Honda",
            modelo="Civic",
            año=2020, # Añadido campo requerido
            sector=sector, # Añadido campo requerido
            propietario=propietario
        )
        
        # Test de Obtener (GET by ID)
        retrieve_response = api_client_authenticated.get(f"/api/fleet/vehiculos/{vehiculo.id}/")
        assert retrieve_response.status_code == 200
        assert retrieve_response.data["placa"] == "ABC-789"

        # Test de Actualizar (PUT)
        update_data = {
            "placa": "DEF-456",
            "marca": "Honda",
            "modelo": "Civic",
            "año": 2021, # Añadido campo requerido para PUT
            "sector": sector.id, # Añadido campo requerido para PUT
            "propietario": propietario.id
        }
        update_response = api_client_authenticated.put(f"/api/fleet/vehiculos/{vehiculo.id}/", update_data, format='json')
        assert update_response.status_code == 200, f"Falló la actualización. Error: {update_response.data}"
        
        vehiculo.refresh_from_db()
        assert vehiculo.placa == "DEF-456", "La placa del vehículo no se actualizó correctamente."

        # Test de Eliminar (DELETE) - Verifica el soft delete
        delete_response = api_client_authenticated.delete(f"/api/fleet/vehiculos/{vehiculo.id}/")
        assert delete_response.status_code == 200, "El código de estado para la desactivación debe ser 200."
        
        vehiculo.refresh_from_db()
        assert not vehiculo.activo, "El vehículo no fue desactivado (activo=False) en la BBDD."
