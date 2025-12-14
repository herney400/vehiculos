# 🎯 ETAPA 3: Migraciones y Pruebas - App Inspections

## ✅ Lo que hemos creado

1. ✅ App `apps/inspections` con estructura completa
2. ✅ **7 Modelos creados:**
   - **TipoRespuesta** (Maestro): Tipos de respuesta (Sí/No, Texto, Lista, Numérico)
   - **NivelRiesgo** (Maestro): Niveles de riesgo (Alto, Medio, Bajo) + `bloquea_operacion`
   - **GrupoTipo** (Maestro): Grupos para preguntas de vehículo (Frenos, Luces, etc.)
   - **Pregunta**: Preguntas con `ambito` (SALUD/VEHICULO)
   - **ReporteSalud**: Chequeo de salud del conductor
   - **InspeccionRealizada**: Registro de inspección completada
   - **Respuesta**: Respuestas individuales a preguntas
3. ✅ Django Admin completo con inlines y búsquedas
4. ✅ **Signals implementados** (Lógica de negocio automática):
   - Cambio automático de estado del vehículo
   - Envío de alertas por email
5. ✅ Tests unitarios para todos los modelos
6. ✅ Comando personalizado: `crear_maestros_inspecciones`
7. ✅ Configuración de emails en `settings.py`

---

## 🚀 Comandos a ejecutar en la VM

### 1. Crear las migraciones

```bash
python manage.py makemigrations inspections
```

**Salida esperada:**
```
Migrations for 'inspections':
  apps/inspections/migrations/0001_initial.py
    - Create model TipoRespuesta
    - Create model NivelRiesgo
    - Create model GrupoTipo
    - Create model Pregunta
    - Create model ReporteSalud
    - Create model InspeccionRealizada
    - Create model Respuesta
```

### 2. Aplicar las migraciones

```bash
python manage.py migrate
```

### 3. Crear los datos maestros iniciales

```bash
python manage.py crear_maestros_inspecciones
```

**Esto creará:**
- 4 Tipos de Respuesta (Sí/No, Texto Libre, Lista, Numérico)
- 3 Niveles de Riesgo (Alto, Medio, Bajo)
- 8 Grupos de Tipo (Frenos, Luces, Neumáticos, Motor, Documentación, Carrocería, Limpieza, Equipamiento)

### 4. (Opcional) Ejecutar tests

```bash
python manage.py test apps.inspections
```

---

## 🧪 Pruebas en el Admin de Django

Accede a: `http://192.168.56.10:8000/admin`

### A) Verificar Maestros Creados

1. **Tipos de Respuesta**:
   - Debe haber 4 tipos: Sí/No, Texto Libre, Lista de Opciones, Numérico
   
2. **Niveles de Riesgo**:
   - Alto (🔒 Bloquea Operación = True, Color: #FF0000)
   - Medio (Color: #FFA500)
   - Bajo (Color: #008000)

3. **Grupos de Tipo**:
   - Debe haber 8 grupos ordenados (Frenos, Luces, etc.)

---

### B) Crear Preguntas de SALUD

Click en **"Preguntas"** → **"Agregar Pregunta"**

**Pregunta 1: Chequeo General**
- Texto: `¿Te encuentras en condiciones óptimas de salud para conducir?`
- Ámbito: **Chequeo de Salud del Conductor**
- Tipo Respuesta: **Sí/No**
- Nivel Riesgo: **Alto**
- Grupo Tipo: **(Dejar vacío - no aplica para salud)**
- Obligatoria: ☑️
- Orden: 1

**Pregunta 2: Síntomas Específicos**
- Texto: `¿Presentas algún síntoma que pueda afectar tu capacidad de conducción? (dolor, fiebre, mareo, etc.)`
- Ámbito: **Chequeo de Salud del Conductor**
- Tipo Respuesta: **Texto Libre**
- Nivel Riesgo: **Alto**
- Grupo Tipo: **(Vacío)**
- Obligatoria: ☐ (opcional)
- Orden: 2

---

### C) Crear Preguntas de VEHÍCULO

**Grupo: Frenos**

**Pregunta 1: Frenos Delanteros**
- Texto: `¿Funcionan correctamente los frenos delanteros?`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Sí/No**
- Nivel Riesgo: **Alto** ⚠️ (Bloqueará el vehículo si falla)
- Grupo Tipo: **Frenos**
- Orden: 1

**Pregunta 2: Frenos Traseros**
- Texto: `¿Funcionan correctamente los frenos traseros?`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Sí/No**
- Nivel Riesgo: **Alto**
- Grupo Tipo: **Frenos**
- Orden: 2

**Grupo: Luces**

**Pregunta 3: Luces Delanteras**
- Texto: `¿Funcionan todas las luces delanteras?`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Sí/No**
- Nivel Riesgo: **Medio**
- Grupo Tipo: **Luces**
- Orden: 1

**Pregunta 4: Luces de Freno**
- Texto: `¿Funcionan las luces de freno?`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Sí/No**
- Nivel Riesgo: **Alto**
- Grupo Tipo: **Luces**
- Orden: 2

**Grupo: Documentación**

**Pregunta 5: SOAT**
- Texto: `Estado del SOAT`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Lista de Opciones**
- Opciones Lista: `["Vigente", "Por Vencer (< 30 días)", "Vencido"]`
- Nivel Riesgo: **Alto** (si está vencido)
- Grupo Tipo: **Documentación**
- Orden: 1

**Pregunta 6: Observaciones Generales**
- Texto: `Observaciones adicionales del vehículo`
- Ámbito: **Inspección de Vehículo**
- Tipo Respuesta: **Texto Libre**
- Nivel Riesgo: **Bajo**
- Grupo Tipo: **Documentación**
- Obligatoria: ☐
- Orden: 10

---

### D) Probar Reporte de Salud

1. Click en **"Reportes de Salud"** → **"Agregar"**
2. Datos:
   - Conductor: `conductor1`
   - Apto: ☐ (Marcar como NO apto)
   - Observaciones: `Dolor de cabeza fuerte`
3. Guardar

**Resultado esperado:**
- En la **consola de la VM** verás un email simulado con la alerta
- El reporte aparece en el listado

---

### E) Probar Inspección Completa (Flujo Manual desde Admin)

**Paso 1: Crear Inspección**
1. Click en **"Inspecciones Realizadas"** → **"Agregar"**
2. Datos:
   - Conductor: `conductor1`
   - Vehículo: `ABC-123`
   - Reporte Salud: (Seleccionar uno si existe)
   - Estado Calculado: **Aprobada** (por defecto)
3. Guardar

**Paso 2: Agregar Respuestas**
1. Dentro de la inspección creada, bajar a **"Respuestas"**
2. Agregar líneas con respuestas:
   - Pregunta: `¿Funcionan los frenos delanteros?`
   - Valor Respuesta: `SI`
   
   - Pregunta: `¿Funcionan los frenos traseros?`
   - Valor Respuesta: `NO`  ⚠️ **Falla Crítica**
   
3. Guardar

**Resultado esperado:**
- La inspección cambia a `estado_calculado = "NO_APROBADA"`
- El vehículo cambia a `estado_operativo = "NO_OPERATIVO"`
- En la consola aparece un email de alerta

---

## 🔥 Probar los Signals (Lógica Automática)

Para probar que los signals funcionan correctamente:

### Desde Python Shell:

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

# 1. Probar Reporte de Salud NO APTO
reporte = ReporteSalud.objects.create(
    conductor=conductor,
    apto=False,
    observaciones='Mareo intenso'
)
# → Debe enviar email a consola

# 2. Crear inspección con falla crítica
pregunta_critica = Pregunta.objects.filter(
    nivel_riesgo__bloquea_operacion=True
).first()

inspeccion = InspeccionRealizada.objects.create(
    conductor=conductor,
    vehiculo=vehiculo
)

# Agregar respuesta con falla
Respuesta.objects.create(
    inspeccion_realizada=inspeccion,
    pregunta=pregunta_critica,
    valor_respuesta='NO'
)

# Verificar que el vehículo cambió de estado
vehiculo.refresh_from_db()
print(f"Estado del vehículo: {vehiculo.estado_operativo}")
# Debe ser: NO_OPERATIVO

exit()
```

---

## 📊 Verificar en Base de Datos

```bash
PGPASSWORD=vagrant psql -h 192.168.56.11 -U vagrant -d inspecciones_db
```

```sql
-- Ver maestros
SELECT * FROM inspections_tiporespuesta;
SELECT * FROM inspections_nivelriesgo;
SELECT * FROM inspections_grupotipo;

-- Ver preguntas por ámbito
SELECT ambito, COUNT(*) 
FROM inspections_pregunta 
GROUP BY ambito;

-- Ver inspecciones con su estado
SELECT 
    v.placa,
    u.username,
    i.fecha,
    i.estado_calculado,
    v.estado_operativo
FROM inspections_inspeccionrealizada i
JOIN users_usuario u ON i.conductor_id = u.id
JOIN fleet_vehiculo v ON i.vehiculo_id = v.id
ORDER BY i.fecha DESC;

\q
```

---

## ✅ Checklist de Pruebas

- [ ] Maestros creados (4 tipos, 3 niveles, 8 grupos)
- [ ] Puedes crear preguntas de SALUD sin grupo
- [ ] Preguntas de VEHÍCULO requieren grupo obligatorio
- [ ] Reportes de salud NO APTO envían alerta (ver consola)
- [ ] Inspección con falla crítica cambia vehículo a NO_OPERATIVO
- [ ] Email de alerta aparece en consola
- [ ] El inline de respuestas funciona en inspecciones

---

## 🎓 Conceptos Clave Implementados

1. **Campo `ambito`**: Diferencia SALUD vs VEHICULO
2. **Maestros parametrizables**: Admin configura sin código
3. **Signals**: Lógica automática al guardar
4. **`bloquea_operacion`**: Define si falla es crítica
5. **Email backend consola**: Para desarrollo
6. **JSONField**: Para opciones_lista dinámicas
7. **Validaciones personalizadas**: `clean()` en modelo
8. **Properties**: `es_critica`, `tiene_fallas_criticas`

---

## 📝 Siguiente Paso

Cuando hayas completado todas estas pruebas:

**Avísame** y te explicaré la **ETAPA 4: Notifications** (ya está parcialmente implementada) y la **ETAPA 5: API REST completa**

---

## 🐛 Posibles Errores

### Error: "Column grupo_tipo_id cannot be null"
**Causa:** Intentaste crear pregunta de VEHÍCULO sin grupo  
**Solución:** Asigna un GrupoTipo

### Error: "Column grupo_tipo_id must be null"
**Causa:** Intentaste crear pregunta de SALUD con grupo  
**Solución:** Deja grupo_tipo vacío para preguntas de salud

### Los signals no se ejecutan
**Causa:** La app no está cargada correctamente  
**Solución:** Verifica que `apps.InspectionsConfig` esté en INSTALLED_APPS












