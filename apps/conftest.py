import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from faker import Faker
from apps.users.models import Rol

fake = Faker()

@pytest.fixture(scope="session")
def django_db_setup(django_db_setup, django_db_blocker):
    """
    Configuración de la base de datos para la sesión de pruebas.
    """
    with django_db_blocker.unblock():
        pass

@pytest.fixture
def authenticated_user(db):
    """
    Fixture para crear un usuario y devolver sus credenciales.
    El decorador @pytest.mark.django_db no es necesario en fixtures.
    Se pasa 'db' para asegurar el acceso a la base de datos.
    """
    User = get_user_model()
    # Asegurar que exista al menos un rol para el usuario de pruebas
    rol_admin, _ = Rol.objects.get_or_create(codigo=Rol.ADMIN, defaults={"nombre": "Administrador"})

    try:
        # Intenta obtener el usuario si ya existe para evitar errores de unicidad
        user = User.objects.get(username="testuser")
        password = "password123"
    except User.DoesNotExist:
        user = User.objects.create_user(
            username="testuser",
            password="password123",
            rol=rol_admin,
            first_name="Test",
            last_name="User",
            email="test@example.com",
        )
        password = "password123"
    return user, password

@pytest.fixture
def api_client_authenticated(db, authenticated_user):
    """
    Fixture que devuelve un cliente de API autenticado.
    """
    user, password = authenticated_user
    client = APIClient()
    
    # Asegurarse de que el cliente no esté ya autenticado de una prueba anterior
    client.logout()

    response = client.post("/api/users/auth/login/", {"username": user.username, "password": password})

    if response.status_code != 200:
        # Usar response.content en caso de 404 para evitar AttributeError
        error_data = response.data if hasattr(response, 'data') else response.content
        pytest.fail(f"No se pudo autenticar al usuario de prueba. Status: {response.status_code}, Response: {error_data}")
    access_token = response.data.get("access")
    if not access_token:
        pytest.fail("El token de acceso no fue encontrado en la respuesta de login.")

    client.credentials(HTTP_AUTHORIZATION=f"Bearer {access_token}")
    return client
