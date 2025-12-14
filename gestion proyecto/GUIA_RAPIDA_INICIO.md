# 🚀 Guía Rápida de Inicio

## Para Probar la API en 5 Minutos

---

## ✅ Paso 1: Verificar que el Servidor Esté Corriendo

```bash
# Conectar a la VM
vagrant ssh app

# Activar entorno virtual
cd /vagrant
source /home/vagrant/venv/bin/activate

# Iniciar servidor
python manage.py runserver 0.0.0.0:8000
```

**Mantén esta terminal abierta** (el servidor debe estar corriendo).

---

## ✅ Paso 2: Abrir Swagger UI

En tu navegador, ve a:

```
http://192.168.56.10:8000/swagger/
```

Verás la interfaz interactiva de Swagger con todos los endpoints.

---

## ✅ Paso 3: Autenticarse

### 1. Busca el endpoint de login:
- Sección: **"api/users"**
- Endpoint: **`POST /api/users/auth/login/`**

### 2. Haz clic en "Try it out"

### 3. Usa estas credenciales:
```json
{
  "username": "admin",
  "password": "admin"
}
```

### 4. Haz clic en "Execute"

### 5. Copia el token `access` de la respuesta:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",  ← COPIA ESTO
  "refresh": "..."
}
```

---

## ✅ Paso 4: Configurar Autorización

### 1. Haz clic en el botón verde **"Authorize"** (candado) en la parte superior derecha

### 2. En el campo que aparece, escribe:
```
Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```
(La palabra "Bearer" seguida de un espacio y tu token)

### 3. Haz clic en **"Authorize"**

### 4. Haz clic en **"Close"**

🎉 **¡Ya estás autenticado!** Ahora puedes probar cualquier endpoint.

---

## ✅ Paso 5: Probar Endpoints

### Ejemplo 1: Listar Roles

1. Busca: **`GET /api/users/roles/`**
2. Haz clic en **"Try it out"**
3. Haz clic en **"Execute"**

Verás la lista de roles:
```json
[
  {
    "id": 1,
    "codigo": "ADMIN",
    "nombre": "Administrador",
    ...
  },
  {
    "id": 2,
    "codigo": "CONDUCTOR",
    "nombre": "Conductor",
    ...
  }
]
```

### Ejemplo 2: Crear un Sector

1. Busca: **`POST /api/fleet/sectores/`**
2. Haz clic en **"Try it out"**
3. Modifica el JSON:
```json
{
  "nombre": "Sector Norte",
  "descripcion": "Zona norte de la ciudad",
  "codigo": "NORTE"
}
```
4. Haz clic en **"Execute"**
5. Verás **201 Created** si todo salió bien

### Ejemplo 3: Ver Mi Perfil

1. Busca: **`GET /api/users/usuarios/perfil/`**
2. Haz clic en **"Try it out"**
3. Haz clic en **"Execute"**

Verás tu información de usuario.

---

## 🎯 Flujo Completo de Inspección (App Móvil)

Para probar el flujo completo que usaría la app móvil:

### 1. Iniciar Inspección
**`POST /api/inspections/flujo/iniciar_inspeccion/`**
```json
{
  "vehiculo_id": 1
}
```

### 2. Reporte de Salud
**`POST /api/inspections/flujo/enviar_reporte_salud/`**
```json
{
  "apto": true,
  "observaciones": "Me siento bien"
}
```

### 3. Obtener Preguntas
**`GET /api/inspections/flujo/obtener_preguntas_vehiculo/`**

### 4. Enviar Inspección Completa
**`POST /api/inspections/flujo/enviar_inspeccion_completa/`**
```json
{
  "vehiculo_id": 1,
  "reporte_salud_id": 1,
  "observaciones_generales": "Todo en orden",
  "respuestas": [
    {
      "pregunta_id": 1,
      "valor_respuesta": "SI"
    },
    {
      "pregunta_id": 2,
      "valor_respuesta": "SI"
    }
  ]
}
```

---

## 📱 Usando Postman (Alternativa)

### 1. Importar Colección

En Postman:
1. Clic en **"Import"**
2. Selecciona: **`Inspecciones_API.postman_collection.json`**

### 2. Importar Entorno

1. Clic en el ícono de engranaje ⚙️
2. **"Import"**
3. Selecciona: **`Desarrollo.postman_environment.json`**
4. Selecciona el entorno "Desarrollo" en el dropdown

### 3. Ejecutar Login

1. Abre la carpeta **"1. Autenticación"**
2. Selecciona **"Login"**
3. Haz clic en **"Send"**

El token se guardará automáticamente. ✅

### 4. Probar Otros Endpoints

Todos los endpoints ya tienen el token configurado. Solo selecciona y envía.

---

## 🖥️ Usando Terminal (curl)

### Script Automatizado

```bash
# Dar permisos de ejecución
chmod +x test_api.sh

# Ejecutar
./test_api.sh
```

El script probará automáticamente 10 endpoints y mostrará los resultados.

### Manual

```bash
# 1. Login
curl -X POST http://192.168.56.10:8000/api/users/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin"}'

# 2. Guardar token
TOKEN="TU_TOKEN_AQUI"

# 3. Listar roles
curl -X GET http://192.168.56.10:8000/api/users/roles/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## 📚 Documentación Completa

Para información detallada, consulta:

- 📖 **[README.md](README.md)** - Documentación principal
- 🧪 **[MANUAL_PRUEBAS_API.md](MANUAL_PRUEBAS_API.md)** - Manual completo de pruebas
- 📋 **[COMANDOS_REFERENCIA.md](COMANDOS_REFERENCIA.md)** - Todos los comandos
- 📚 **[HISTORIA_DEL_PROYECTO.md](HISTORIA_DEL_PROYECTO.md)** - Historia completa
- 🚀 **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Despliegue a producción

---

## 🌐 URLs Útiles

- **Swagger UI:** http://192.168.56.10:8000/swagger/
- **Admin Django:** http://192.168.56.10:8000/admin/
- **ReDoc:** http://192.168.56.10:8000/redoc/

**Credenciales por defecto:**
- Username: `admin`
- Password: `admin`

---

## ❓ Problemas Comunes

### El servidor no inicia
```bash
# Verifica que estés en la VM
vagrant ssh app

# Verifica que el entorno virtual esté activado
source /home/vagrant/venv/bin/activate

# Verifica el puerto
python manage.py runserver 0.0.0.0:8000
```

### "Authentication credentials were not provided"
- Asegúrate de haber hecho clic en **"Authorize"** en Swagger
- O que estés enviando el header: `Authorization: Bearer TOKEN`

### Token expirado
- Haz login de nuevo para obtener un nuevo token
- O usa el endpoint `/api/users/auth/refresh/` con tu refresh token

### No puedo acceder a Swagger
- Verifica que el servidor esté corriendo
- Verifica la URL: `http://192.168.56.10:8000/swagger/` (no https)
- Verifica que la VM esté activa: `vagrant status`

---

## 🎉 ¡Listo!

Ahora puedes:
- ✅ Probar todos los endpoints en Swagger
- ✅ Crear sectores, vehículos, conductores
- ✅ Configurar preguntas de inspección
- ✅ Simular el flujo completo de inspección
- ✅ Ver notificaciones

**¡Explora la API y diviértete probando!** 🚀

