# 📝 Referencia Rápida de Comandos

## Comandos Ejecutados Durante el Desarrollo

### Desarrollo en Vagrant

#### 1. Acceso a VM
```bash
# Conectar a VM app
vagrant ssh app

# Conectar a VM database
vagrant ssh db

# Ver estado de VMs
vagrant status

# Iniciar VMs
vagrant up

# Detener VMs
vagrant halt
```

#### 2. Entorno Virtual
```bash
# Activar entorno virtual
source /home/vagrant/venv/bin/activate

# Desactivar
deactivate
```

#### 3. Django - Migraciones
```bash
# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate

# Ver migraciones
python manage.py showmigrations

# Revertir migración
python manage.py migrate app_name migration_name
```

#### 4. Django - Servidor
```bash
# Iniciar servidor de desarrollo
python manage.py runserver 0.0.0.0:8000

# Detener servidor
Ctrl + C
```

#### 5. Django - Comandos Personalizados
```bash
# Crear roles iniciales
python manage.py crear_roles_iniciales

# Crear maestros de inspecciones
python manage.py crear_maestros_inspecciones
```

#### 6. Django - Superusuario
```bash
# Crear superusuario (método normal)
python manage.py createsuperuser

# Crear superusuario manualmente (shell)
python manage.py shell
>>> from apps.users.models import Rol, Usuario
>>> rol_admin = Rol.objects.get(codigo='ADMIN')
>>> Usuario.objects.create_superuser(
...     username='admin',
...     email='admin@example.com',
...     password='admin',
...     rol=rol_admin
... )
>>> exit()
```

#### 7. Django - Shell
```bash
# Abrir shell interactivo
python manage.py shell

# Shell con IPython (si está instalado)
python manage.py shell -i ipython
```

#### 8. Django - Archivos Estáticos
```bash
# Recolectar archivos estáticos
python manage.py collectstatic

# Sin confirmación
python manage.py collectstatic --noinput

# Limpiar y recolectar
python manage.py collectstatic --clear --noinput
```

#### 9. Django - Verificaciones
```bash
# Verificar proyecto
python manage.py check

# Verificar configuración de producción
python manage.py check --deploy

# Ver configuración
python manage.py diffsettings
```

### PostgreSQL

#### 1. Acceso
```bash
# Conectar como usuario postgres
sudo -u postgres psql

# Conectar a base de datos específica
sudo -u postgres psql -d inspecciones_db

# Desde otro usuario
psql -U vagrant -d inspecciones_db -h localhost
```

#### 2. Comandos dentro de psql
```sql
-- Listar bases de datos
\l

-- Conectar a base de datos
\c inspecciones_db

-- Listar tablas
\dt

-- Describir tabla
\d nombre_tabla

-- Listar usuarios
\du

-- Salir
\q
```

#### 3. Gestión de Base de Datos
```bash
# Crear base de datos
sudo -u postgres createdb inspecciones_db

# Eliminar base de datos
sudo -u postgres dropdb inspecciones_db

# Backup
pg_dump -U vagrant inspecciones_db > backup.sql

# Restore
psql -U vagrant inspecciones_db < backup.sql
```

#### 4. Reset Completo de Base de Datos (usado durante desarrollo)
```sql
-- Conectar como postgres
sudo -u postgres psql

-- Eliminar y recrear
DROP DATABASE IF EXISTS inspecciones_db;
CREATE DATABASE inspecciones_db OWNER vagrant;
GRANT ALL PRIVILEGES ON DATABASE inspecciones_db TO vagrant;

-- Salir
\q
```

### Git (si usas control de versiones)

```bash
# Inicializar repositorio
git init

# Agregar archivos
git add .

# Commit
git commit -m "Mensaje del commit"

# Ver estado
git status

# Ver log
git log --oneline

# Crear rama
git checkout -b feature/nueva-funcionalidad

# Cambiar rama
git checkout main

# Merge
git merge feature/nueva-funcionalidad
```

---

## Comandos para Producción

### 1. Instalación Inicial del Servidor

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias
sudo apt install -y python3.10 python3.10-venv python3.10-dev \
  build-essential libpq-dev postgresql postgresql-contrib \
  nginx git curl wget certbot python3-certbot-nginx

# Crear usuario
sudo adduser inspecciones
sudo usermod -aG sudo inspecciones

# Firewall
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Configuración del Proyecto

```bash
# Como usuario inspecciones
su - inspecciones

# Clonar proyecto
git clone <URL> proyecto
cd proyecto

# Crear entorno virtual
python3.10 -m venv venv
source venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Crear directorios
mkdir -p logs media staticfiles backups

# Aplicar migraciones
python manage.py migrate

# Crear datos iniciales
python manage.py crear_roles_iniciales
python manage.py crear_maestros_inspecciones

# Crear superusuario
python manage.py createsuperuser

# Recolectar estáticos
python manage.py collectstatic --noinput
```

### 3. Servicios Systemd

```bash
# Crear servicio
sudo nano /etc/systemd/system/inspecciones.service

# Recargar daemon
sudo systemctl daemon-reload

# Iniciar servicio
sudo systemctl start inspecciones

# Habilitar en boot
sudo systemctl enable inspecciones

# Ver estado
sudo systemctl status inspecciones

# Reiniciar
sudo systemctl restart inspecciones

# Detener
sudo systemctl stop inspecciones

# Ver logs
sudo journalctl -u inspecciones -f
```

### 4. Nginx

```bash
# Crear configuración
sudo nano /etc/nginx/sites-available/inspecciones

# Crear symlink
sudo ln -s /etc/nginx/sites-available/inspecciones /etc/nginx/sites-enabled/

# Verificar configuración
sudo nginx -t

# Reiniciar
sudo systemctl restart nginx

# Ver logs
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log
```

### 5. SSL con Certbot

```bash
# Obtener certificado
sudo certbot --nginx -d tudominio.com -d www.tudominio.com

# Renovar manualmente
sudo certbot renew

# Simular renovación
sudo certbot renew --dry-run

# Ver certificados
sudo certbot certificates
```

### 6. Despliegue y Actualización

```bash
# Usar script automatizado
chmod +x deploy.sh
./deploy.sh

# O manualmente:
cd ~/proyecto
source venv/bin/activate
git pull origin main
pip install -r requirements.txt --upgrade
python manage.py migrate
python manage.py collectstatic --noinput
sudo systemctl restart inspecciones
sudo systemctl restart nginx
```

### 7. Backup y Restore

```bash
# Backup de base de datos
pg_dump -U inspecciones_user inspecciones_prod > backup_$(date +%Y%m%d).sql

# Backup completo (incluye media)
tar -czf backup_completo_$(date +%Y%m%d).tar.gz \
  ~/proyecto/media \
  backup_$(date +%Y%m%d).sql

# Restore
psql -U inspecciones_user inspecciones_prod < backup_20241105.sql
```

### 8. Monitoreo

```bash
# Ver procesos de Gunicorn
ps aux | grep gunicorn

# Ver conexiones activas
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443

# Espacio en disco
df -h

# Uso de memoria
free -h

# Procesos que más usan CPU
top

# Estado de PostgreSQL
sudo systemctl status postgresql
sudo -u postgres psql -c "SELECT * FROM pg_stat_activity;"
```

---

## Comandos de Emergencia

### Reiniciar Todo

```bash
sudo systemctl restart inspecciones nginx postgresql
```

### Ver Todos los Logs

```bash
# Gunicorn
tail -f ~/proyecto/logs/gunicorn-error.log

# Nginx
sudo tail -f /var/log/nginx/error.log

# PostgreSQL
sudo tail -f /var/log/postgresql/postgresql-14-main.log

# Systemd
sudo journalctl -u inspecciones -n 100
```

### Limpiar Caché

```bash
# Django
python manage.py clearsessions

# Nginx
sudo nginx -s reload
```

### Reset de Permisos

```bash
# Archivos del proyecto
sudo chown -R inspecciones:www-data ~/proyecto
sudo chmod -R 755 ~/proyecto

# Socket de Gunicorn
sudo chmod 660 ~/proyecto/gunicorn.sock
sudo chown inspecciones:www-data ~/proyecto/gunicorn.sock
```

---

## Testing API

### Con curl

```bash
# Login
curl -X POST http://192.168.56.10:8000/api/users/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'

# Con token
TOKEN="tu_token_aqui"
curl -X GET http://192.168.56.10:8000/api/users/roles/ \
  -H "Authorization: Bearer $TOKEN"

# POST
curl -X POST http://192.168.56.10:8000/api/fleet/sectores/ \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Sector Norte","codigo":"NORTE"}'
```

### Con httpie (alternativa más legible)

```bash
# Instalar
sudo apt install httpie

# Login
http POST http://192.168.56.10:8000/api/users/auth/login/ \
  username=admin password=admin

# Con token
http GET http://192.168.56.10:8000/api/users/roles/ \
  "Authorization: Bearer $TOKEN"
```

---

## 🎯 Comandos Más Usados (Cheat Sheet)

### Desarrollo
```bash
vagrant ssh app
source /home/vagrant/venv/bin/activate
python manage.py runserver 0.0.0.0:8000
```

### Migraciones
```bash
python manage.py makemigrations
python manage.py migrate
```

### Producción - Despliegue
```bash
./deploy.sh
```

### Producción - Reinicio
```bash
sudo systemctl restart inspecciones nginx
```

### Ver Logs
```bash
sudo journalctl -u inspecciones -f
```

---

**¡Referencia completa de comandos!** 📋












