# 📡 ETAPA 5: API REST Completa

## ✅ Descripción

En esta etapa se ha implementado la **API REST completa** para todo el sistema de inspecciones vehiculares, incluyendo:

- 🔐 **Autenticación JWT** con endpoints de login, refresh y verify
- 👥 **API de Usuarios** con permisos personalizados
- 🚗 **API de Fleet** (Sectores, Vehículos, Asignaciones)
- 📋 **API de Inspecciones** completa con maestros y flujo de inspección
- 🔔 **API de Notificaciones** con funcionalidades avanzadas
- 📚 **Documentación Swagger** automática e interactiva

---

## 🚀 Comandos a Ejecutar

### 1️⃣ Conectarse a la VM

```bash
vagrant ssh app
cd /vagrant
source /home/vagrant/venv/bin/activate
```

### 2️⃣ Verificar que no hay cambios pendientes

```bash
python manage.py makemigrations
```

**Salida esperada:** `No changes detected` (porque ya hicimos todas las migraciones en etapas anteriores)

### 3️⃣ Iniciar el servidor de desarrollo

```bash
python manage.py runserver 0.0.0.0:8000
```

### 4️⃣ Probar la API desde tu navegador

Abre tu navegador y visita:

- **Admin Django:** http://192.168.56.10:8000/admin/
- **Swagger UI (Documentación):** http://192.168.56.10:8000/swagger/
- **ReDoc (Documentación alternativa):** http://192.168.56.10:8000/redoc/

---

## 🧪 Pruebas de Endpoints

### 🔐 1. Autenticación JWT

#### Obtener Token (Login)

```bash
POST http://192.168.56.10:8000/api/users/auth/login/
Content-Type: application/json

{
  "username": "admin",
  "password": "admin"
}
```

**Respuesta esperada:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

#### Usar el Token

Copia el `access` token y úsalo en todas las peticiones:

```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

#### Refrescar Token

```bash
POST http://192.168.56.10:8000/api/users/auth/refresh/
Content-Type: application/json

{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

---

### 👥 2. Usuarios

#### Obtener perfil del usuario actual

```bash
GET http://192.168.56.10:8000/api/users/usuarios/perfil/
Authorization: Bearer {tu_token}
```

#### Listar todos los usuarios (Admin)

```bash
GET http://192.168.56.10:8000/api/users/usuarios/
Authorization: Bearer {tu_token}
```

#### Listar solo conductores

```bash
GET http://192.168.56.10:8000/api/users/usuarios/conductores/
Authorization: Bearer {tu_token}
```

#### Crear usuario

```bash
POST http://192.168.56.10:8000/api/users/usuarios/
Authorization: Bearer {tu_token}
Content-Type: application/json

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

---

### 🚗 3. Fleet (Vehículos)

#### Listar vehículos

```bash
GET http://192.168.56.10:8000/api/fleet/vehiculos/
Authorization: Bearer {tu_token}
```

#### Crear sector

```bash
POST http://192.168.56.10:8000/api/fleet/sectores/
Authorization: Bearer {tu_token}
Content-Type: application/json

{
  "nombre": "Sector Norte",
  "descripcion": "Zona norte de la ciudad",
  "codigo": "NORTE"
}
```

#### Crear vehículo

```bash
POST http://192.168.56.10:8000/api/fleet/vehiculos/
Authorization: Bearer {tu_token}
Content-Type: application/json

{
  "placa": "ABC123",
  "marca": "Toyota",
  "modelo": "Hilux",
  "año": 2023,
  "color": "Blanco",
  "sector": 1
}
```

#### Asignar vehículo a conductor

```bash
POST http://192.168.56.10:8000/api/fleet/asignaciones/
Authorization: Bearer {tu_token}
Content-Type: application/json

{
  "conductor": 2,
  "vehiculo": 1,
  "observaciones": "Asignación inicial"
}
```

#### Mis vehículos (Conductor)

```bash
GET http://192.168.56.10:8000/api/fleet/vehiculos/mis_vehiculos/
Authorization: Bearer {token_conductor}
```

---

### 📋 4. Inspecciones

#### Listar preguntas de salud

```bash
GET http://192.168.56.10:8000/api/inspections/preguntas/preguntas_salud/
Authorization: Bearer {tu_token}
```

#### Listar preguntas de vehículo

```bash
GET http://192.168.56.10:8000/api/inspections/preguntas/preguntas_vehiculo/
Authorization: Bearer {tu_token}
```

#### Crear pregunta (Admin)

```bash
POST http://192.168.56.10:8000/api/inspections/preguntas/
Authorization: Bearer {tu_token}
Content-Type: application/json

{
  "texto_pregunta": "¿Los frenos responden correctamente?",
  "ambito": "VEHICULO",
  "tipo_respuesta": 1,
  "nivel_riesgo": 1,
  "grupo_tipo": 1,
  "orden": 1,
  "activa": true
}
```

#### Flujo completo de inspección (Conductor)

**Paso 1: Iniciar inspección**
```bash
POST http://192.168.56.10:8000/api/inspections/flujo/iniciar_inspeccion/
Authorization: Bearer {token_conductor}
Content-Type: application/json

{
  "vehiculo_id": 1
}
```

**Paso 2: Enviar reporte de salud**
```bash
POST http://192.168.56.10:8000/api/inspections/flujo/enviar_reporte_salud/
Authorization: Bearer {token_conductor}
Content-Type: application/json

{
  "apto": true,
  "observaciones": "Sin novedad"
}
```

**Paso 3: Obtener preguntas de vehículo**
```bash
GET http://192.168.56.10:8000/api/inspections/flujo/obtener_preguntas_vehiculo/
Authorization: Bearer {token_conductor}
```

**Paso 4: Enviar inspección completa**
```bash
POST http://192.168.56.10:8000/api/inspections/flujo/enviar_inspeccion_completa/
Authorization: Bearer {token_conductor}
Content-Type: application/json

{
  "vehiculo_id": 1,
  "reporte_salud_id": 1,
  "observaciones_finales": "Inspección completada",
  "respuestas": [
    {
      "pregunta_id": 1,
      "valor_respuesta": "SI"
    },
    {
      "pregunta_id": 2,
      "valor_respuesta": "SI"
    },
    {
      "pregunta_id": 3,
      "valor_respuesta": "NO"
    }
  ]
}
```

---

### 🔔 5. Notificaciones

#### Mis notificaciones

```bash
GET http://192.168.56.10:8000/api/notifications/notificaciones/mis_notificaciones/
Authorization: Bearer {tu_token}
```

#### Contador de no leídas

```bash
GET http://192.168.56.10:8000/api/notifications/notificaciones/contador_no_leidas/
Authorization: Bearer {tu_token}
```

#### Marcar como leída

```bash
POST http://192.168.56.10:8000/api/notifications/notificaciones/{id}/marcar_leida/
Authorization: Bearer {tu_token}
```

#### Marcar todas como leídas

```bash
POST http://192.168.56.10:8000/api/notifications/notificaciones/marcar_multiples_leidas/
Authorization: Bearer {tu_token}
Content-Type: application/json

{
  "marcar_todas": true
}
```

---

## 📊 Estructura de URLs de la API

```
/admin/                                    # Django Admin
/swagger/                                  # Documentación Swagger UI
/redoc/                                    # Documentación ReDoc

# USERS
/api/users/auth/login/                     # Login JWT
/api/users/auth/refresh/                   # Refresh token
/api/users/auth/verify/                    # Verificar token
/api/users/usuarios/                       # CRUD usuarios
/api/users/usuarios/perfil/                # Perfil actual
/api/users/usuarios/cambiar_password/      # Cambiar contraseña
/api/users/usuarios/conductores/           # Listar conductores
/api/users/usuarios/administradores/       # Listar admins
/api/users/roles/                          # Listar roles

# FLEET
/api/fleet/sectores/                       # CRUD sectores
/api/fleet/vehiculos/                      # CRUD vehículos
/api/fleet/vehiculos/mis_vehiculos/        # Vehículos del conductor
/api/fleet/vehiculos/operativos/           # Vehículos operativos
/api/fleet/vehiculos/no_operativos/        # Vehículos no operativos
/api/fleet/vehiculos/{id}/cambiar_estado/  # Cambiar estado manual
/api/fleet/asignaciones/                   # CRUD asignaciones
/api/fleet/asignaciones/asignar_masivo/    # Asignación masiva

# INSPECTIONS
/api/inspections/tipos-respuesta/          # Tipos de respuesta (maestro)
/api/inspections/niveles-riesgo/           # Niveles de riesgo (maestro)
/api/inspections/grupos-tipo/              # Grupos de preguntas (maestro)
/api/inspections/preguntas/                # CRUD preguntas
/api/inspections/preguntas/preguntas_salud/ # Preguntas de salud
/api/inspections/preguntas/preguntas_vehiculo/ # Preguntas de vehículo
/api/inspections/preguntas/reordenar/      # Reordenar preguntas
/api/inspections/reportes-salud/           # CRUD reportes salud
/api/inspections/reportes-salud/mi_reporte/ # Crear mi reporte
/api/inspections/inspecciones/             # CRUD inspecciones
/api/inspections/inspecciones/mis_inspecciones/ # Mis inspecciones
/api/inspections/inspecciones/estadisticas/ # Estadísticas
/api/inspections/inspecciones/{id}/respuestas_detalle/ # Respuestas

# FLUJO DE INSPECCIÓN (App Móvil)
/api/inspections/flujo/iniciar_inspeccion/ # Paso 1
/api/inspections/flujo/enviar_reporte_salud/ # Paso 2
/api/inspections/flujo/obtener_preguntas_vehiculo/ # Paso 3
/api/inspections/flujo/enviar_inspeccion_completa/ # Paso 4

# NOTIFICATIONS
/api/notifications/notificaciones/         # CRUD notificaciones
/api/notifications/notificaciones/mis_notificaciones/ # Mis notificaciones
/api/notifications/notificaciones/no_leidas/ # No leídas
/api/notifications/notificaciones/contador_no_leidas/ # Contador
/api/notifications/notificaciones/{id}/marcar_leida/ # Marcar leída
/api/notifications/notificaciones/marcar_multiples_leidas/ # Marcar múltiples
/api/notifications/notificaciones/por_tipo/ # Agrupar por tipo
/api/notifications/notificaciones/criticas_recientes/ # Críticas recientes
```

---

## 🎯 Características Implementadas

### 🔐 Autenticación y Permisos
- ✅ JWT con access y refresh tokens
- ✅ Permisos personalizados: `IsAdmin`, `IsConductor`, `IsAdminOrReadOnly`
- ✅ Endpoints protegidos según rol
- ✅ Tiempo de vida de tokens configurable

### 👥 Gestión de Usuarios
- ✅ CRUD completo de usuarios
- ✅ Endpoint de perfil actual
- ✅ Cambio de contraseña
- ✅ Filtros por rol y estado
- ✅ Soft delete (desactivación)

### 🚗 Gestión de Fleet
- ✅ CRUD de sectores, vehículos y asignaciones
- ✅ Filtros por sector, estado operativo
- ✅ Endpoint "mis vehículos" para conductores
- ✅ Listados de vehículos operativos/no operativos
- ✅ Cambio manual de estado operativo
- ✅ Asignación masiva de vehículos

### 📋 Sistema de Inspecciones
- ✅ CRUD de maestros (Tipos Respuesta, Niveles Riesgo, Grupos)
- ✅ CRUD de preguntas con validaciones
- ✅ Endpoints específicos para preguntas de salud y vehículo
- ✅ Reordenamiento de preguntas
- ✅ Reportes de salud
- ✅ Inspecciones con respuestas anidadas
- ✅ **Flujo completo de inspección en 4 pasos**
- ✅ Estadísticas de inspecciones
- ✅ Cálculo automático de estado (signal)
- ✅ Actualización automática de estado de vehículo (signal)

### 🔔 Sistema de Notificaciones
- ✅ CRUD de notificaciones
- ✅ Filtros por tipo, prioridad, leída
- ✅ Contador de no leídas (para badges)
- ✅ Marcar individual o masivamente como leída
- ✅ Agrupación por tipo
- ✅ Notificaciones críticas recientes
- ✅ Creación automática vía signals

### 📚 Documentación
- ✅ Swagger UI interactivo
- ✅ ReDoc
- ✅ Esquema OpenAPI completo

---

## 🧪 Probar con Swagger

1. Visita: http://192.168.56.10:8000/swagger/
2. Haz clic en **Authorize** (candado verde arriba a la derecha)
3. Ejecuta el endpoint `/api/users/auth/login/` con:
   ```json
   {
     "username": "admin",
     "password": "admin"
   }
   ```
4. Copia el `access` token de la respuesta
5. En el popup de **Authorize**, pega: `Bearer {access_token}`
6. Ahora puedes probar todos los endpoints directamente desde Swagger

---

## 🎉 ¡Listo!

La API REST está **100% funcional** y lista para ser consumida desde:
- 📱 **App móvil Flutter**
- 💻 **Panel web admin**
- 🔧 **Herramientas como Postman, Insomnia, etc.**

---

## 🚀 Próximos Pasos Opcionales

Si quieres mejorar aún más el sistema:

1. **Implementar subida de imágenes**
   - Instalar Pillow: `pip install Pillow`
   - Descomentar `imagen_evidencia` en `Respuesta`
   - Crear migraciones

2. **Agregar filtros avanzados**
   - Instalar django-filter: `pip install django-filter`
   - Configurar filtros por fecha, rango, etc.

3. **Paginación personalizada**
   - Configurar tamaños de página específicos por endpoint

4. **Versionado de API**
   - Implementar v1, v2, etc.

5. **Rate limiting**
   - Limitar peticiones por usuario

6. **Testing automatizado**
   - Crear tests para cada endpoint

---

**🎊 ¡Felicidades! Has completado el sistema completo de gestión de inspecciones vehiculares.**












