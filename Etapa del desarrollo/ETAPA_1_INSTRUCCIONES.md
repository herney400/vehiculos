# 🎯 ETAPA 1: Migraciones y Pruebas - App Users

## ✅ Lo que hemos hecho hasta ahora

1. ✅ Creado directorio `apps/` para organizar todas las aplicaciones
2. ✅ Creada app `apps/users` con estructura completa
3. ✅ Modelos creados:
   - **Rol**: Maestro de roles (Administrador, Conductor)
   - **Usuario**: Usuario personalizado extendiendo AbstractUser
4. ✅ Configurado Django Admin para ambos modelos
5. ✅ Permisos personalizados creados (IsAdmin, IsConductor)
6. ✅ Configurado `AUTH_USER_MODEL = 'apps.users.Usuario'` en settings.py

---

## 🚀 Comandos a ejecutar en la VM Vagrant

### 1. Conectarse a la VM
```bash
vagrant ssh app
```

### 2. Ir al directorio del proyecto
```bash
cd /vagrant
```

### 3. Activar el entorno virtual
```bash
source /home/vagrant/venv/bin/activate
```

### 4. Crear las migraciones de la app users
```bash
python manage.py makemigrations
```

**Salida esperada:**
```
Migrations for 'apps.users':
  apps/users/migrations/0001_initial.py
    - Create model Rol
    - Create model Usuario
```

### 5. Aplicar las migraciones a PostgreSQL
```bash
python manage.py migrate
```

**Salida esperada:**
```
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, sessions, users
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying contenttypes.0002_remove_content_type_name... OK
  Applying auth.0001_initial... OK
  ...
  Applying users.0001_initial... OK
```

### 6. Crear los roles iniciales (IMPORTANTE: Antes del superusuario)

Usamos el comando personalizado que creamos:

```bash
python manage.py crear_roles_iniciales
```

**Salida esperada:**
```
✓ Rol ADMIN creado exitosamente.
✓ Rol CONDUCTOR creado exitosamente.

==================================================
Roles en el sistema:
==================================================
  • ADMIN - Administrador
  • CONDUCTOR - Conductor

¡Roles iniciales configurados correctamente!
```

### 7. Crear un superusuario (necesario para acceder al admin)

Ahora sí puedes crear el superusuario:

```bash
python manage.py createsuperuser
```

Te pedirá:
- Username: `admin`
- Email: `admin@example.com`
- Password: (tu contraseña)
- Rol: Elige el ID del rol Administrador (probablemente `1`)

### 8. Ejecutar el servidor Django
```bash
python manage.py runserver 0.0.0.0:8000
```

### 9. Acceder al Admin de Django

Desde tu navegador en Windows:
```
http://192.168.56.10:8000/admin
```

Login con las credenciales del superusuario que creaste.

---

## ✅ Pruebas a realizar en el Admin

### A) Verificar que aparecen las secciones:
- **Usuarios** (con todos los campos personalizados)
- **Roles** (con los 2 roles creados)

### B) Crear un Usuario Conductor desde el Admin:
1. Click en "Usuarios" → "Agregar Usuario"
2. Llenar:
   - Username: `conductor1`
   - Password: (tu contraseña)
   - Rol: Seleccionar "Conductor"
   - First Name: Juan
   - Last Name: Pérez
   - Email: conductor1@example.com
   - Documento Identidad: 12345678
3. Guardar

### C) Verificar que se guardó correctamente:
- Debe aparecer en la lista de usuarios
- El campo "Rol" debe mostrar "Conductor"

---

## 🎯 Resultado Esperado

Si todo funciona correctamente:

✅ Las migraciones se aplicaron sin errores
✅ Los 2 roles están en la base de datos
✅ Puedes crear usuarios desde el admin
✅ Los usuarios tienen el campo "rol" correctamente asignado
✅ El servidor Django está corriendo en el puerto 8000

---

## ❌ Posibles Errores y Soluciones

### Error: "No such table: users_rol"
**Causa:** No se aplicaron las migraciones
**Solución:** Ejecuta `python manage.py migrate`

### Error: "Cannot create superuser - rol_id cannot be null"
**Causa:** No existen roles en la base de datos
**Solución:** Crea los roles primero desde el shell (ver paso 6)

### Error: "Connection refused" al acceder a PostgreSQL
**Causa:** La VM de base de datos no está corriendo
**Solución:** 
```bash
# Desde tu máquina Windows, en el directorio del proyecto
vagrant status
vagrant up db
```

---

## 📝 Siguiente Paso

Cuando hayas completado todas estas pruebas y confirmado que funciona:

**Avísame** y procederemos con la **ETAPA 2: Crear app Fleet (Vehículos y Sectores)**

---

## 💡 Tip: Ver las tablas creadas en PostgreSQL

Si quieres verificar las tablas en PostgreSQL:

```bash
# Desde la VM app
python manage.py dbshell
```

Dentro de PostgreSQL:
```sql
-- Listar todas las tablas
\dt

-- Ver estructura de la tabla Usuario
\d users_usuario

-- Ver todos los roles
SELECT * FROM users_rol;

-- Salir
\q
```

