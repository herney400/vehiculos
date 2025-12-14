# 🧪 Manual Completo de Pruebas de API

## Sistema de Inspecciones Vehiculares

Este manual te guiará paso a paso para probar todos los endpoints de la API.

---

## 📋 Tabla de Contenidos

1. [Preparación Inicial](#preparación-inicial)
2. [Método 1: Swagger UI (Recomendado)](#método-1-swagger-ui)
3. [Método 2: Postman](#método-2-postman)
4. [Método 3: Curl (Terminal)](#método-3-curl)
5. [Flujos Completos de Prueba](#flujos-completos)
6. [Ejemplos por Módulo](#ejemplos-por-módulo)
7. [Solución de Problemas](#solución-de-problemas)

---

## 1. Preparación Inicial

### ✅ Verificar que el Servidor Esté Corriendo

```bash
# En tu VM
vagrant ssh app
cd /vagrant
source /home/vagrant/venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

### ✅ URLs Disponibles

- **Swagger UI:** http://192.168.56.10:8000/swagger/
- **ReDoc:** http://192.168.56.10:8000/redoc/
- **Admin Django:** http://192.168.56.10:8000/admin/

### ✅ Credenciales por Defecto

Si creaste el superusuario con los comandos anteriores:
- **Username:** `admin`
- **Password:** `admin`

---

## 2. Método 1: Swagger UI (⭐ Recomendado para Principiantes)

### Paso 1: Acceder a Swagger

1. Abre tu navegador
2. Ve a: http://192.168.56.10:8000/swagger/
3. Verás la interfaz interactiva de Swagger

### Paso 2: Autenticarse

#### Obtener Token JWT

1. Busca la sección **"api/users"**
2. Expande **`POST /api/users/auth/login/`**
3. Haz clic en **"Try it out"**
4. Modifica el JSON con tus credenciales:

```json
{
  "username": "admin",
  "password": "admin"
}
```

5. Haz clic en **"Execute"**
6. En la respuesta verás:

```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

7. **COPIA el token `access`** (sin comillas)

#### Configurar Autorización en Swagger

1. Haz clic en el botón **"Authorize"** (candado verde) en la parte superior derecha
2. En el campo que aparece, escribe:
```
Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```
(Reemplaza con tu token real, incluyendo la palabra "Bearer" seguida de un espacio)

3. Haz clic en **"Authorize"**
4. Haz clic en **"Close"**

¡Ahora estás autenticado! Puedes probar cualquier endpoint.

### Paso 3: Probar Endpoints

#### Ejemplo: Listar Roles

1. Busca **`GET /api/users/roles/`**
2. Haz clic en **"Try it out"**
3. Haz clic en **"Execute"**
4. Verás la respuesta:

```json
[
  {
    "id": 1,
    "codigo": "ADMIN",
    "nombre": "Administrador",
    "descripcion": "Usuario con acceso completo al sistema",
    "activo": true,
    "fecha_creacion": "2024-11-05T00:00:00Z"
  },
  {
    "id": 2,
    "codigo": "CONDUCTOR",
    "nombre": "Conductor",
    "descripcion": "Usuario que realiza inspecciones de vehículos",
    "activo": true,
    "fecha_creacion": "2024-11-05T00:00:00Z"
  }
]
```

#### Ejemplo: Crear un Sector

1. Busca **`POST /api/fleet/sectores/`**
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
5. Si todo está bien, verás código **201 Created**

---

## 3. Método 2: Postman

### Instalación

Descarga Postman desde: https://www.postman.com/downloads/

### Configuración Inicial

#### 1. Crear una Colección

1. Abre Postman
2. Clic en **"New"** → **"Collection"**
3. Nombre: `Inspecciones API`
4. Clic en **"Create"**

#### 2. Configurar Variables de Entorno

1. Clic en el ícono de engranaje ⚙️ (Environment)
2. Clic en **"Add"**
3. Nombre: `Desarrollo`
4. Agrega estas variables:

| Variable | Initial Value | Current Value |
|----------|--------------|---------------|
| base_url | http://192.168.56.10:8000 | http://192.168.56.10:8000 |
| access_token | (vacío) | (vacío) |

5. Guarda

### Requests en Postman

#### 1. Login (Obtener Token)

**Request:**
- **Method:** POST
- **URL:** `{{base_url}}/api/users/auth/login/`
- **Headers:**
  - `Content-Type: application/json`
- **Body (raw, JSON):**
```json
{
  "username": "admin",
  "password": "admin"
}
```

**Guardar el token automáticamente:**

En la pestaña **Tests**, agrega este script:

```javascript
var jsonData = pm.response.json();
pm.environment.set("access_token", jsonData.access);
```

**Envía el request** y el token se guardará automáticamente.

#### 2. Listar Roles (Con Token)

**Request:**
- **Method:** GET
- **URL:** `{{base_url}}/api/users/roles/`
- **Headers:**
  - `Authorization: Bearer {{access_token}}`

**Envía** y verás los roles.

#### 3. Crear Usuario

**Request:**
- **Method:** POST
- **URL:** `{{base_url}}/api/users/usuarios/`
- **Headers:**
  - `Authorization: Bearer {{access_token}}`
  - `Content-Type: application/json`
- **Body (raw, JSON):**
```json
{
  "username": "conductor01",
  "password": "conductor123",
  "password2": "conductor123",
  "email": "conductor01@example.com",
  "first_name": "Juan",
  "last_name": "Pérez",
  "rol": 2,
  "telefono": "3001234567",
  "documento_identidad": "1234567890"
}
```

#### 4. Crear Sector

**Request:**
- **Method:** POST
- **URL:** `{{base_url}}/api/fleet/sectores/`
- **Headers:**
  - `Authorization: Bearer {{access_token}}`
  - `Content-Type: application/json`
- **Body:**
```json
{
  "nombre": "Sector Sur",
  "descripcion": "Zona sur de la ciudad",
  "codigo": "SUR"
}
```

---

## 4. Método 3: Curl (Terminal)

### 1. Login

```bash
curl -X POST http://192.168.56.10:8000/api/users/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin"
  }'
```

**Respuesta:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLC...",
  "access": "eyJ0eXAiOiJKV1QiLC..."
}
```

**Guarda el token en una variable:**
```bash
TOKEN="eyJ0eXAiOiJKV1QiLC..."
```

### 2. Listar Roles

```bash
curl -X GET http://192.168.56.10:8000/api/users/roles/ \
  -H "Authorization: Bearer $TOKEN"
```

### 3. Ver Mi Perfil

```bash
curl -X GET http://192.168.56.10:8000/api/users/usuarios/perfil/ \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Listar Sectores

```bash
curl -X GET http://192.168.56.10:8000/api/fleet/sectores/ \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Crear Sector

```bash
curl -X POST http://192.168.56.10:8000/api/fleet/sectores/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Sector Este",
    "descripcion": "Zona este de la ciudad",
    "codigo": "ESTE"
  }'
```

### 6. Crear Vehículo

```bash
curl -X POST http://192.168.56.10:8000/api/fleet/vehiculos/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "placa": "ABC123",
    "marca": "Toyota",
    "modelo": "Hilux",
    "año": 2023,
    "color": "Blanco",
    "sector": 1,
    "numero_interno": "V001"
  }'
```

### 7. Crear Pregunta de Inspección

```bash
curl -X POST http://192.168.56.10:8000/api/inspections/preguntas/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "texto": "¿Los frenos funcionan correctamente?",
    "ambito": "VEHICULO",
    "tipo_respuesta": 1,
    "nivel_riesgo": 1,
    "grupo_tipo": 1,
    "orden": 1,
    "activa": true
  }'
```

---

## 5. Flujos Completos de Prueba

### 🎯 Flujo 1: Configuración Inicial del Sistema (Admin)

#### Paso 1: Login como Admin

```bash
curl -X POST http://192.168.56.10:8000/api/users/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin"}'
```

Guarda el token.

#### Paso 2: Crear un Conductor

```bash
curl -X POST http://192.168.56.10:8000/api/users/usuarios/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "conductor01",
    "password": "conductor123",
    "password2": "conductor123",
    "email": "conductor01@example.com",
    "first_name": "Juan",
    "last_name": "Pérez",
    "rol": 2,
    "telefono": "3001234567",
    "documento_identidad": "1234567890"
  }'
```

#### Paso 3: Crear un Sector

```bash
curl -X POST http://192.168.56.10:8000/api/fleet/sectores/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Sector Norte",
    "codigo": "NORTE",
    "descripcion": "Zona norte"
  }'
```

#### Paso 4: Crear un Vehículo

```bash
curl -X POST http://192.168.56.10:8000/api/fleet/vehiculos/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "placa": "ABC123",
    "marca": "Toyota",
    "modelo": "Hilux",
    "año": 2023,
    "color": "Blanco",
    "sector": 1,
    "numero_interno": "V001"
  }'
```

#### Paso 5: Asignar Vehículo a Conductor

```bash
curl -X POST http://192.168.56.10:8000/api/fleet/asignaciones/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "conductor": 2,
    "vehiculo": 1,
    "observaciones": "Asignación inicial"
  }'
```

#### Paso 6: Crear Preguntas de Inspección

```bash
# Pregunta 1: Frenos
curl -X POST http://192.168.56.10:8000/api/inspections/preguntas/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "texto": "¿Los frenos funcionan correctamente?",
    "ambito": "VEHICULO",
    "tipo_respuesta": 1,
    "nivel_riesgo": 1,
    "grupo_tipo": 1,
    "orden": 1,
    "activa": true
  }'

# Pregunta 2: Luces
curl -X POST http://192.168.56.10:8000/api/inspections/preguntas/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "texto": "¿Todas las luces funcionan?",
    "ambito": "VEHICULO",
    "tipo_respuesta": 1,
    "nivel_riesgo": 2,
    "grupo_tipo": 2,
    "orden": 2,
    "activa": true
  }'
```

---

### 🎯 Flujo 2: Inspección Completa (Conductor)

#### Paso 1: Login como Conductor

```bash
curl -X POST http://192.168.56.10:8000/api/users/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "conductor01", "password": "conductor123"}'
```

Guarda el nuevo token.

#### Paso 2: Ver Mis Vehículos Asignados

```bash
curl -X GET http://192.168.56.10:8000/api/fleet/vehiculos/mis_vehiculos/ \
  -H "Authorization: Bearer $TOKEN"
```

#### Paso 3: Iniciar Inspección

```bash
curl -X POST http://192.168.56.10:8000/api/inspections/flujo/iniciar_inspeccion/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehiculo_id": 1
  }'
```

#### Paso 4: Enviar Reporte de Salud

```bash
curl -X POST http://192.168.56.10:8000/api/inspections/flujo/enviar_reporte_salud/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "apto": true,
    "observaciones": "Me siento bien, sin síntomas"
  }'
```

**Respuesta:**
```json
{
  "reporte_id": 1,
  "apto": true,
  "mensaje": "Reporte de salud registrado exitosamente",
  "siguiente_paso": "preguntas_vehiculo"
}
```

#### Paso 5: Obtener Preguntas del Vehículo

```bash
curl -X GET http://192.168.56.10:8000/api/inspections/flujo/obtener_preguntas_vehiculo/ \
  -H "Authorization: Bearer $TOKEN"
```

**Respuesta:**
```json
{
  "preguntas": [
    {
      "id": 1,
      "texto": "¿Los frenos funcionan correctamente?",
      "tipo_respuesta_codigo": "SI_NO",
      "nivel_riesgo_codigo": "ALTO",
      "bloquea_si_falla": true,
      "opciones_lista": null,
      "orden": 1
    },
    {
      "id": 2,
      "texto": "¿Todas las luces funcionan?",
      "tipo_respuesta_codigo": "SI_NO",
      "nivel_riesgo_codigo": "MEDIO",
      "bloquea_si_falla": false,
      "opciones_lista": null,
      "orden": 2
    }
  ],
  "siguiente_paso": "enviar_respuestas"
}
```

#### Paso 6: Enviar Inspección Completa

```bash
curl -X POST http://192.168.56.10:8000/api/inspections/flujo/enviar_inspeccion_completa/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehiculo_id": 1,
    "reporte_salud_id": 1,
    "observaciones_generales": "Inspección completada sin novedad",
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
  }'
```

**Respuesta:**
```json
{
  "mensaje": "Inspección registrada exitosamente",
  "inspeccion": {
    "id": 1,
    "conductor": 2,
    "vehiculo": 1,
    "estado_calculado": "APROBADA",
    "fecha": "2024-11-05T01:30:00Z"
  },
  "estado": "APROBADA",
  "puede_operar": true
}
```

---

## 6. Ejemplos por Módulo

### 👥 Usuarios

```bash
# Listar todos los usuarios (Admin)
GET /api/users/usuarios/

# Ver mi perfil
GET /api/users/usuarios/perfil/

# Actualizar mi perfil
PUT /api/users/usuarios/perfil/
{
  "email": "nuevo@email.com",
  "first_name": "Nombre",
  "last_name": "Apellido",
  "telefono": "3001234567"
}

# Cambiar mi contraseña
POST /api/users/usuarios/cambiar_password/
{
  "old_password": "conductor123",
  "new_password": "nueva_password",
  "new_password2": "nueva_password"
}

# Listar solo conductores (Admin)
GET /api/users/usuarios/conductores/
```

### 🚗 Flota

```bash
# Listar todos los vehículos
GET /api/fleet/vehiculos/

# Filtrar vehículos por sector
GET /api/fleet/vehiculos/?sector=1

# Filtrar vehículos operativos
GET /api/fleet/vehiculos/operativos/

# Filtrar vehículos NO operativos
GET /api/fleet/vehiculos/no_operativos/

# Ver detalle de un vehículo
GET /api/fleet/vehiculos/1/

# Cambiar estado de vehículo manualmente (Admin)
POST /api/fleet/vehiculos/1/cambiar_estado/
{
  "estado_operativo": "NO_OPERATIVO"
}

# Asignación masiva de vehículos (Admin)
POST /api/fleet/asignaciones/asignar_masivo/
{
  "conductor_id": 2,
  "vehiculos_ids": [1, 2, 3],
  "observaciones": "Asignación masiva de flota norte"
}
```

### 📋 Inspecciones

```bash
# Listar preguntas de salud
GET /api/inspections/preguntas/preguntas_salud/

# Listar preguntas de vehículo
GET /api/inspections/preguntas/preguntas_vehiculo/

# Crear pregunta con lista de opciones
POST /api/inspections/preguntas/
{
  "texto": "¿Cuál es el estado de los neumáticos?",
  "ambito": "VEHICULO",
  "tipo_respuesta": 3,
  "nivel_riesgo": 1,
  "grupo_tipo": 3,
  "opciones_lista": {
    "opciones": ["Excelente", "Bueno", "Regular", "Malo", "Crítico"]
  },
  "orden": 5,
  "activa": true
}

# Ver mis inspecciones (Conductor)
GET /api/inspections/inspecciones/mis_inspecciones/

# Ver estadísticas (Admin)
GET /api/inspections/inspecciones/estadisticas/

# Ver respuestas de una inspección
GET /api/inspections/inspecciones/1/respuestas_detalle/
```

### 🔔 Notificaciones

```bash
# Ver mis notificaciones
GET /api/notifications/notificaciones/mis_notificaciones/

# Ver solo no leídas
GET /api/notifications/notificaciones/no_leidas/

# Ver contador de no leídas (para badge)
GET /api/notifications/notificaciones/contador_no_leidas/

# Marcar una notificación como leída
POST /api/notifications/notificaciones/1/marcar_leida/

# Marcar todas como leídas
POST /api/notifications/notificaciones/marcar_multiples_leidas/
{
  "marcar_todas": true
}

# Ver notificaciones por tipo
GET /api/notifications/notificaciones/por_tipo/

# Ver notificaciones críticas recientes (Admin)
GET /api/notifications/notificaciones/criticas_recientes/
```

---

## 7. Solución de Problemas

### ❌ Error: "detail": "Authentication credentials were not provided."

**Problema:** No estás enviando el token.

**Solución:** Agrega el header:
```
Authorization: Bearer TU_TOKEN_AQUI
```

### ❌ Error: "detail": "Given token not valid for any token type"

**Problema:** El token expiró o es inválido.

**Solución:** Haz login de nuevo para obtener un nuevo token.

### ❌ Error: "detail": "You do not have permission to perform this action."

**Problema:** Tu rol no tiene permisos para ese endpoint.

**Solución:** Verifica que estés usando el usuario correcto (Admin para operaciones administrativas).

### ❌ Error 404: "Not Found"

**Problema:** La URL está mal escrita.

**Solución:** Verifica que la URL tenga el formato correcto:
```
http://192.168.56.10:8000/api/...
```

### ❌ Error: "This field is required."

**Problema:** Falta algún campo obligatorio en el JSON.

**Solución:** Revisa la documentación de Swagger para ver todos los campos requeridos.

---

## 📊 Códigos de Respuesta HTTP

- **200 OK:** Operación exitosa (GET, PUT, PATCH)
- **201 Created:** Recurso creado exitosamente (POST)
- **204 No Content:** Operación exitosa sin contenido (DELETE)
- **400 Bad Request:** Datos inválidos en la petición
- **401 Unauthorized:** No autenticado
- **403 Forbidden:** No tiene permisos
- **404 Not Found:** Recurso no encontrado
- **500 Internal Server Error:** Error del servidor

---

## 🎯 Tips y Mejores Prácticas

1. **Usa Swagger primero** para familiarizarte con los endpoints
2. **Guarda tus tokens** en variables de entorno
3. **Los tokens expiran** después de 1 hora (configurable)
4. **Usa el refresh token** para obtener uno nuevo sin hacer login
5. **Lee los códigos de error** para entender qué salió mal
6. **Verifica los logs** del servidor si algo falla

---

## 🚀 Próximos Pasos

Ahora que sabes cómo probar la API:

1. **Crea datos de prueba** (sectores, vehículos, conductores)
2. **Prueba el flujo completo** de inspección
3. **Verifica las notificaciones** cuando hay fallas críticas
4. **Prueba los diferentes roles** (Admin vs Conductor)
5. **Explora todos los endpoints** en Swagger

---

**¡Listo para probar tu API!** 🎉

