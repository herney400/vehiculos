# 🎯 ETAPA 2: Migraciones y Pruebas - App Fleet

## ✅ Lo que hemos creado

1. ✅ App `apps/fleet` con estructura completa
2. ✅ **3 Modelos creados:**
   - **Sector**: Maestro de zonas/sectores (ej: "Zona Norte", "Zona Sur")
   - **Vehiculo**: Datos del vehículo con relación a Sector y estado operativo
   - **AsignacionVehiculo**: Relación M2M (Conductor ↔ Vehículos asignados)
3. ✅ Django Admin configurado con inlines y búsquedas
4. ✅ Tests unitarios para los 3 modelos
5. ✅ App registrada en `settings.py`

---

## 🚀 Comandos a ejecutar en la VM

### 1. Crear las migraciones de fleet

```bash
python manage.py makemigrations fleet
```

**Salida esperada:**
```
Migrations for 'fleet':
  apps/fleet/migrations/0001_initial.py
    - Create model Sector
    - Create model Vehiculo
    - Create model AsignacionVehiculo
```

### 2. Aplicar las migraciones

```bash
python manage.py migrate
```

**Salida esperada:**
```
Running migrations:
  Applying fleet.0001_initial... OK
```

### 3. (Opcional) Ejecutar tests

```bash
python manage.py test apps.fleet
```

---

## ✅ Pruebas en el Admin de Django

### A) Crear Sectores

1. Accede a: `http://192.168.56.10:8000/admin`
2. Click en **"Sectores"** → **"Agregar Sector"**
3. Crear algunos ejemplos:
   - **Sector 1:**
     - Nombre: `Zona Norte`
     - Código: `ZN`
     - Descripción: `Operaciones de la zona norte de la ciudad`
   - **Sector 2:**
     - Nombre: `Zona Sur`
     - Código: `ZS`
   - **Sector 3:**
     - Nombre: `Zona Centro`
     - Código: `ZC`

### B) Crear Vehículos

1. Click en **"Vehículos"** → **"Agregar Vehículo"**
2. Crear ejemplo:
   - Placa: `ABC-123`
   - Marca: `Toyota`
   - Modelo: `Hilux`
   - Año: `2022`
   - Color: `Blanco`
   - Sector: `Zona Norte`
   - Estado Operativo: `Operativo`
   - Kilometraje: `50000`

### C) Crear un Conductor (si no tienes uno)

1. Click en **"Usuarios"** → **"Agregar Usuario"**
2. Datos:
   - Username: `conductor1`
   - Password: `conductor123`
   - Rol: **Conductor**
   - First Name: `Juan`
   - Last Name: `Pérez`
   - Email: `conductor1@test.com`
   - Documento Identidad: `12345678`

### D) Asignar Vehículo a Conductor

**Opción 1: Desde el vehículo (con Inline)**
1. Click en el vehículo creado (ABC-123)
2. En la sección **"Asignaciones de vehículos"** al final
3. Agregar línea:
   - Conductor: `conductor1`
   - Activo: ☑️
   - Observaciones: `Asignación inicial`
4. Guardar

**Opción 2: Desde Asignaciones directamente**
1. Click en **"Asignaciones de Vehículos"** → **"Agregar"**
2. Seleccionar:
   - Conductor: `conductor1`
   - Vehículo: `ABC-123`
   - Activo: ☑️
3. Guardar

---

## 📊 Verificaciones Importantes

### ✅ Checklist de Pruebas:

- [ ] Puedes crear sectores sin problema
- [ ] Puedes crear vehículos asignados a sectores
- [ ] El campo "Estado Operativo" por defecto es "Operativo"
- [ ] Solo puedes asignar usuarios con rol "Conductor" (no Admin)
- [ ] La asignación muestra: `Juan Pérez → ABC-123`
- [ ] En el listado de vehículos se ve el sector asignado
- [ ] El contador de vehículos por sector funciona
- [ ] El Inline de asignaciones aparece al editar un vehículo

---

## 🎯 Relaciones Creadas

```
Sector (1) ──────── (N) Vehículo
                       │
                       │ (N)
                       │
                       ▼
              AsignacionVehiculo ──── (1) Usuario (Conductor)
              (Tabla M2M)
```

**Ejemplo:**
```
Sector: "Zona Norte"
  └─ Vehículo: ABC-123 (Toyota Hilux)
      └─ Asignado a: Juan Pérez (Conductor)
```

---

## 🔍 Comandos Útiles para Verificar

### Verificar datos en PostgreSQL:

```bash
PGPASSWORD=vagrant psql -h 192.168.56.11 -U vagrant -d inspecciones_db
```

Dentro de PostgreSQL:
```sql
-- Ver todos los sectores
SELECT * FROM fleet_sector;

-- Ver todos los vehículos con su sector
SELECT v.placa, v.marca, v.modelo, s.nombre as sector
FROM fleet_vehiculo v
JOIN fleet_sector s ON v.sector_id = s.id;

-- Ver asignaciones
SELECT 
    u.username,
    u.first_name,
    u.last_name,
    v.placa,
    a.fecha_asignacion,
    a.activo
FROM fleet_asignacionvehiculo a
JOIN users_usuario u ON a.conductor_id = u.id
JOIN fleet_vehiculo v ON a.vehiculo_id = v.id;

-- Salir
\q
```

---

## ❌ Posibles Errores y Soluciones

### Error: "No such table: fleet_sector"
**Causa:** No se aplicaron las migraciones  
**Solución:** `python manage.py migrate`

### Error: "Cannot assign user: rol must be Conductor"
**Causa:** Intentas asignar un usuario Admin  
**Solución:** Solo los usuarios con rol "CONDUCTOR" pueden asignarse

### Error: "Duplicate key value violates unique constraint"
**Causa:** Ya existe un sector/vehículo/asignación con esos valores  
**Solución:** Verifica que placa, código de sector sean únicos

---

## 📝 Siguiente Paso

Cuando hayas completado todas estas pruebas y confirmado que funciona:

**Avísame** y procederemos con la **ETAPA 3: Crear app Inspections**
- Maestros: TipoRespuesta, NivelRiesgo, GrupoTipo
- Modelo Pregunta (con ámbito SALUD/VEHICULO)
- Modelos: ReporteSalud, InspeccionRealizada, Respuesta

---

## 🎓 Conceptos Aplicados en esta Etapa

1. **Relación ForeignKey con PROTECT**: Sector → Vehículo
2. **Relación M2M explícita**: AsignacionVehiculo (through table)
3. **limit_choices_to**: Solo conductores en AsignacionVehiculo
4. **Admin Inlines**: Asignaciones dentro de la vista de Vehículo
5. **Properties en modelos**: `cantidad_vehiculos`, `es_operativo`
6. **unique_together**: Evita asignaciones duplicadas
7. **select_related**: Optimización de queries en admin












