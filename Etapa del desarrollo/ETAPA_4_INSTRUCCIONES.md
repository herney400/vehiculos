# 🎯 ETAPA 4: App Notifications - Notificaciones Internas

## ✅ Lo que hemos creado

1. ✅ App `apps/notifications` con estructura completa
2. ✅ **Modelo Notificacion**:
   - Tipos: SALUD_CONDUCTOR, VEHICULO_RIESGO_ALTO, INSPECCION_RECHAZADA, SISTEMA
   - Prioridades: ALTA, MEDIA, BAJA
   - Relaciones con InspeccionRealizada, ReporteSalud, Vehiculo
   - Estado de lectura (leída/no leída)
3. ✅ Django Admin con colores y acciones masivas
4. ✅ **Signals actualizados** para crear notificaciones automáticamente
5. ✅ Tests unitarios
6. ✅ Integración completa con sistema de inspecciones

---

## 🚀 Comandos a ejecutar en la VM

### 1. Crear las migraciones

```bash
python manage.py makemigrations notifications
```

**Salida esperada:**
```
Migrations for 'notifications':
  apps/notifications/migrations/0001_initial.py
    - Create model Notificacion
```

### 2. Aplicar las migraciones

```bash
python manage.py migrate
```

### 3. (Opcional) Ejecutar tests

```bash
python manage.py test apps.notifications
```

---

## 🔥 Probar el Sistema de Notificaciones

Accede al admin: `http://192.168.56.10:8000/admin`

### **Prueba 1: Notificación de Conductor No Apto**

1. Ve a **"Reportes de Salud"** → **"Agregar"**
2. Datos:
   - Conductor: `conductor1`
   - Apto: **☐ Desmarcado** (NO apto)
   - Observaciones: `Dolor de cabeza fuerte y mareo`
3. **Guardar**

**Resultado esperado:**
- ✅ Email en consola de la VM
- ✅ **Notificación creada** en "Notificaciones"
- Verifica: Ve a **"Notificaciones"** → Verás:
  - 🏥 [Alerta de Salud del Conductor]
  - Título: "Conductor [Nombre] - No Apto"
  - Prioridad: **ALTA** (color rojo)
  - Estado: **✗ No Leída** (color rojo)

---

### **Prueba 2: Notificación de Falla Crítica en Vehículo**

**Desde Python Shell:**

```bash
python manage.py shell
```

```python
from apps.users.models import Usuario
from apps.fleet.models import Vehiculo
from apps.inspections.models import *

# Obtener datos
conductor = Usuario.objects.filter(rol__codigo='CONDUCTOR').first()
vehiculo = Vehiculo.objects.first()

# Obtener pregunta crítica (con nivel de riesgo ALTO y bloquea_operacion=True)
pregunta_critica = Pregunta.objects.filter(
    nivel_riesgo__bloquea_operacion=True,
    ambito='VEHICULO'
).first()

# Crear inspección
inspeccion = InspeccionRealizada.objects.create(
    conductor=conductor,
    vehiculo=vehiculo
)

# Agregar respuesta con FALLA
Respuesta.objects.create(
    inspeccion_realizada=inspeccion,
    pregunta=pregunta_critica,
    valor_respuesta='NO'  # ← Falla crítica
)

# Verificar que se creó la notificación
from apps.notifications.models import Notificacion
print(f"Notificaciones creadas: {Notificacion.objects.count()}")

# Ver última notificación
notif = Notificacion.objects.last()
print(f"Tipo: {notif.get_tipo_display()}")
print(f"Título: {notif.titulo}")
print(f"Prioridad: {notif.get_prioridad_display()}")

exit()
```

**Resultado esperado:**
- ✅ Email en consola
- ✅ **Notificación creada** automáticamente
- ✅ Vehículo cambió a **NO_OPERATIVO**
- Verifica en admin: Ve a **"Notificaciones"** → Verás:
  - 🚨 [Vehículo con Falla de Alto Riesgo]
  - Título: "Vehículo [PLACA] - Falla Crítica Detectada"
  - Prioridad: **ALTA** (rojo)
  - Enlaces a: Inspección, Vehículo

---

## 🎨 Funcionalidades del Admin de Notificaciones

### **Vista de Lista:**
- ✅ Iconos por tipo (🏥 🚨 ❌ 📢)
- ✅ Colores según prioridad
- ✅ Estado visual (✓ Leída / ✗ No Leída)

### **Acciones Masivas:**
1. Selecciona varias notificaciones
2. En el menú desplegable de "Acción":
   - **"Marcar como leídas"** → Marca todas como leídas
   - **"Marcar como no leídas"** → Marca como no leídas

### **Filtros Disponibles:**
- Estado (Leída/No Leída)
- Tipo (Salud, Vehículo, etc.)
- Prioridad (Alta, Media, Baja)
- Fecha de creación

### **Búsqueda:**
- Por título, mensaje, usuario destinatario

---

## 📊 Ver Notificaciones en el Admin

1. **Todas las notificaciones:**
   - Click en **"Notificaciones"**
   - Verás lista ordenada por fecha (más recientes primero)

2. **Solo no leídas:**
   - Filtro: **"Leída" → "No"**

3. **Por prioridad:**
   - Filtro: **"Prioridad" → "Alta"**

4. **Marcar como leída:**
   - Abrir una notificación
   - Marcar checkbox "Leída"
   - Guardar
   - O usar acción masiva desde la lista

---

## 🔔 Cómo Funciona la Integración

### **Flujo Automático:**

```
1. Conductor reporta NO apto (ReporteSalud)
   ↓
2. Signal detecta apto=False
   ↓
3. Se ejecutan 2 acciones:
   a) enviar_alerta_salud_conductor() → Email a consola
   b) crear_notificacion_salud_conductor() → Notificación en BD
   ↓
4. Notificación aparece en panel admin
```

```
1. Inspector completa inspección con falla crítica
   ↓
2. Signal detecta respuesta negativa en pregunta con bloquea_operacion=True
   ↓
3. Se ejecutan 3 acciones:
   a) Cambiar vehículo a NO_OPERATIVO
   b) enviar_alerta_falla_critica() → Email
   c) crear_notificacion_falla_critica() → Notificación
   ↓
4. Notificación aparece en panel con enlaces a inspección y vehículo
```

---

## 🎯 Casos de Uso

### **1. Admin revisa notificaciones diarias:**
- Filtra por "No Leídas"
- Ve alertas críticas (rojas)
- Click en notificación → Ve detalles completos
- Click en "Inspección relacionada" → Va a la inspección
- Marca como leída

### **2. Centro de Alertas (Futuro en API):**
```
GET /api/notifications/?leida=false&prioridad=ALTA
→ Retorna notificaciones críticas no leídas
```

### **3. Widget de Campana (Futuro Frontend):**
- Muestra contador de no leídas
- Lista últimas 5 notificaciones
- Click → Marca como leída
- Real-time con WebSockets

---

## 📝 Estructura del Modelo

```python
Notificacion
├── tipo: SALUD_CONDUCTOR | VEHICULO_RIESGO_ALTO | INSPECCION_RECHAZADA | SISTEMA
├── titulo: String (200 chars)
├── mensaje: Text
├── prioridad: ALTA | MEDIA | BAJA
├── usuario_destino: FK Usuario (Admin) - Null = Todos los admins
├── leida: Boolean
├── fecha_lectura: DateTime (null si no leída)
├── fecha_creacion: DateTime
└── Relaciones opcionales:
    ├── inspeccion_relacionada: FK InspeccionRealizada
    ├── reporte_salud_relacionado: FK ReporteSalud
    └── vehiculo_relacionado: FK Vehiculo
```

---

## 🎓 Conceptos Implementados

1. ✅ **Signals con múltiples acciones** (email + notificación)
2. ✅ **Admin con format_html** (colores, estilos)
3. ✅ **Acciones masivas personalizadas**
4. ✅ **Índices de BD** para optimización
5. ✅ **Properties en modelo** (`es_critica`, `icono`)
6. ✅ **Relaciones opcionales** (blank=True, null=True)
7. ✅ **Import lazy** dentro de funciones (evitar circular imports)

---

## ✅ Checklist de Pruebas

- [ ] Migraciones aplicadas sin errores
- [ ] Reportar conductor NO apto crea notificación
- [ ] Inspección con falla crítica crea notificación
- [ ] Las notificaciones muestran iconos y colores
- [ ] Acción "Marcar como leídas" funciona
- [ ] Filtros funcionan correctamente
- [ ] Enlaces a objetos relacionados funcionan
- [ ] En consola aparecen mensajes de email Y notificación

---

## 📝 Siguiente Paso

Cuando hayas probado las notificaciones:

**ETAPA 5: API REST Completa** (Próxima y última etapa)
- Serializers para todas las apps
- ViewSets con permisos
- Endpoints completos
- Documentación Swagger
- Autenticación JWT

---

## 💡 Nota Importante

Las notificaciones se crean **automáticamente** mediante los signals. No necesitas crearlas manualmente desde el admin (aunque puedes hacerlo para pruebas).

El sistema está diseñado para que:
- 📧 **Email** → Para notificaciones externas urgentes
- 📬 **Notificaciones** → Para historial y panel interno

**¿Probaste el sistema de notificaciones? ¿Funcionan correctamente?** 🚀












