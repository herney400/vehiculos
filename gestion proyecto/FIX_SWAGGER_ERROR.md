# 🔧 Solución al Error de Swagger

## El Problema

El error "Failed to load API definition - Internal Server Error" ocurre porque Swagger no puede generar el esquema de la API. Esto típicamente se debe a **importaciones circulares entre serializers**.

## Solución 1: Verificar el error exacto en la terminal

**Ejecuta en tu VM:**

```bash
vagrant ssh app
cd /vagrant
source /home/vagrant/venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

Luego desde el navegador intenta acceder a:
- http://192.168.56.10:8000/swagger/

**COPIA EL ERROR COMPLETO** que aparece en la terminal donde está corriendo el servidor (no en el navegador). Ese error me dirá exactamente qué está fallando.

---

## Solución 2: Probar sin Swagger primero

Antes de arreglar Swagger, verifica que la API funcione correctamente:

```bash
# En la VM, ejecuta:
python manage.py check
```

Si muestra "System check identified no issues (0 silenced)", entonces el problema está solo en Swagger.

Prueba un endpoint directamente (sin Swagger):

```bash
# En la VM:
curl http://localhost:8000/api/users/roles/
```

O desde tu navegador Windows:
- http://192.168.56.10:8000/api/users/roles/

Si esto funciona y muestra JSON, entonces la API está bien y solo necesitamos arreglar Swagger.

---

## Solución 3: URL alternativa para ver el esquema

Intenta acceder a la definición JSON directamente:

```
http://192.168.56.10:8000/swagger.json
```

Esto te mostrará el error JSON específico de por qué falla.

---

## Solución 4: Deshabilitar temporalmente algunos endpoints

Si el problema persiste, podemos temporalmente comentar algunas rutas para identificar cuál ViewSet causa el problema.

Modifica `core_project/urls.py` temporalmente así:

```python
urlpatterns = [
    # Admin de Django
    path('admin/', admin.site.urls),
    
    # API REST (comentar las que causen problemas)
    path('api/users/', include('apps.users.urls')),
    # path('api/fleet/', include('apps.fleet.urls')),
    # path('api/inspections/', include('apps.inspections.urls')),
    # path('api/notifications/', include('apps.notifications.urls')),
    
    # Documentación Swagger
    path('swagger<format>/', schema_view.without_ui(cache_timeout=0), name='schema-json'),
    path('swagger/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),
]
```

Luego prueba Swagger. Si funciona con solo `users`, ve descomentando una por una hasta encontrar la que falla.

---

## Solución 5: Comandos de diagnóstico

Ejecuta estos comandos en orden y dame el resultado de cada uno:

```bash
# 1. Verificar instalación de drf-yasg
pip show drf-yasg

# 2. Verificar que todas las dependencias están
pip list | grep -i django

# 3. Verificar migraciones
python manage.py showmigrations

# 4. Probar importaciones
python manage.py shell
```

En el shell:
```python
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework import permissions
print("drf-yasg funciona correctamente")
exit()
```

---

## Información que Necesito

Para ayudarte mejor, necesito que me compartas:

1. **El error completo de la terminal** cuando intentas acceder a Swagger
2. **El resultado de `python manage.py check`**
3. **El resultado de acceder a** `http://192.168.56.10:8000/api/users/roles/` (sin Swagger)
4. **La versión de drf-yasg:** `pip show drf-yasg`

Con esta información podré darte una solución exacta.

---

## Error Común: Falta el esquema OpenAPI

Si el error dice algo como "Could not load API definition", intenta esta URL alternativa:

```
http://192.168.56.10:8000/swagger/?format=openapi
```

---

**Por favor, ejecuta estos pasos y compárteme los resultados para continuar.**












