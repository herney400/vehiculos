# 🚀 Guía de Despliegue a Producción

## Sistema de Gestión de Inspecciones Vehiculares

Esta guía te ayudará a llevar el proyecto desde desarrollo (Vagrant) hasta producción en un servidor real.

---

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Preparación del Servidor](#preparación-del-servidor)
3. [Instalación de Dependencias](#instalación-de-dependencias)
4. [Configuración de PostgreSQL](#configuración-de-postgresql)
5. [Configuración del Proyecto](#configuración-del-proyecto)
6. [Configuración de Gunicorn](#configuración-de-gunicorn)
7. [Configuración de Nginx](#configuración-de-nginx)
8. [Configuración de SSL (HTTPS)](#configuración-de-ssl)
9. [Configuración de Variables de Entorno](#configuración-de-variables-de-entorno)
10. [Scripts Automatizados](#scripts-automatizados)
11. [Mantenimiento y Monitoreo](#mantenimiento-y-monitoreo)

---

## 1. Requisitos Previos

### Servidor
- Ubuntu 22.04 LTS o superior
- Al menos 2GB RAM
- 20GB espacio en disco
- IP pública o dominio configurado

### Accesos
- Acceso SSH al servidor
- Usuario con permisos sudo
- Dominio (opcional pero recomendado)

---

## 2. Preparación del Servidor

### Actualizar el sistema

```bash
sudo apt update && sudo apt upgrade -y
```

### Crear usuario para la aplicación

```bash
sudo adduser inspecciones
sudo usermod -aG sudo inspecciones
```

### Configurar firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

## 3. Instalación de Dependencias

### Python y herramientas

```bash
sudo apt install -y python3.10 python3.10-venv python3.10-dev
sudo apt install -y build-essential libpq-dev
sudo apt install -y git curl wget
```

### PostgreSQL

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Nginx

```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### Certbot (para SSL/HTTPS)

```bash
sudo apt install -y certbot python3-certbot-nginx
```

---

## 4. Configuración de PostgreSQL

### Crear base de datos y usuario

```bash
sudo -u postgres psql
```

Dentro de PostgreSQL:

```sql
CREATE DATABASE inspecciones_prod;
CREATE USER inspecciones_user WITH PASSWORD 'TU_CONTRASEÑA_SEGURA_AQUI';
ALTER ROLE inspecciones_user SET client_encoding TO 'utf8';
ALTER ROLE inspecciones_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE inspecciones_user SET timezone TO 'America/Bogota';
GRANT ALL PRIVILEGES ON DATABASE inspecciones_prod TO inspecciones_user;
\q
```

### Configurar PostgreSQL para conexiones locales

```bash
sudo nano /etc/postgresql/14/main/pg_hba.conf
```

Agregar/modificar:
```
# TYPE  DATABASE        USER                    ADDRESS         METHOD
local   inspecciones_prod   inspecciones_user                   md5
```

Reiniciar PostgreSQL:
```bash
sudo systemctl restart postgresql
```

---

## 5. Configuración del Proyecto

### Clonar el proyecto

```bash
su - inspecciones
cd ~
git clone <URL_DE_TU_REPOSITORIO> proyecto
cd proyecto
```

### Crear entorno virtual

```bash
python3.10 -m venv venv
source venv/bin/activate
```

### Instalar dependencias

```bash
pip install --upgrade pip
pip install django==5.2.7
pip install djangorestframework
pip install djangorestframework-simplejwt
pip install psycopg2-binary
pip install django-cors-headers
pip install drf-yasg
pip install gunicorn
pip install python-decouple
pip install pillow  # Si necesitas soporte de imágenes
```

O con requirements.txt:

```bash
pip install -r requirements.txt
```

### Crear archivo requirements.txt

```bash
cat > requirements.txt << EOF
Django==5.2.7
djangorestframework==3.15.0
djangorestframework-simplejwt==5.3.1
psycopg2-binary==2.9.9
django-cors-headers==4.3.1
drf-yasg==1.21.7
gunicorn==21.2.0
python-decouple==3.8
Pillow==10.2.0
EOF
```

---

## 6. Configuración de Variables de Entorno

### Crear archivo .env

```bash
nano ~/proyecto/.env
```

Contenido:

```env
# Django
SECRET_KEY='genera-una-clave-secreta-aqui-con-50-caracteres-minimo'
DEBUG=False
ALLOWED_HOSTS=tudominio.com,www.tudominio.com,IP_DEL_SERVIDOR

# Database
DB_NAME=inspecciones_prod
DB_USER=inspecciones_user
DB_PASSWORD=TU_CONTRASEÑA_SEGURA_AQUI
DB_HOST=localhost
DB_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=https://tudominio.com,https://www.tudominio.com

# Email (configurar según tu proveedor)
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=tu_email@gmail.com
EMAIL_HOST_PASSWORD=tu_contraseña_de_app
DEFAULT_FROM_EMAIL=noreply@tudominio.com
```

### Modificar settings.py para producción

```python
# core_project/settings.py
from decouple import config

SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', default=False, cast=bool)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='').split(',')

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': config('DB_NAME'),
        'USER': config('DB_USER'),
        'PASSWORD': config('DB_PASSWORD'),
        'HOST': config('DB_HOST'),
        'PORT': config('DB_PORT'),
    }
}

# Seguridad en producción
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'

# Archivos estáticos
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
STATIC_URL = '/static/'

MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
MEDIA_URL = '/media/'
```

### Generar SECRET_KEY

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

---

## 7. Migraciones y Configuración Inicial

### Aplicar migraciones

```bash
source ~/proyecto/venv/bin/activate
cd ~/proyecto
python manage.py makemigrations
python manage.py migrate
```

### Crear datos maestros

```bash
python manage.py crear_roles_iniciales
python manage.py crear_maestros_inspecciones
```

### Crear superusuario

```bash
python manage.py createsuperuser
```

### Recolectar archivos estáticos

```bash
python manage.py collectstatic --noinput
```

---

## 8. Configuración de Gunicorn

### Crear archivo de servicio systemd

```bash
sudo nano /etc/systemd/system/inspecciones.service
```

Contenido:

```ini
[Unit]
Description=Gunicorn daemon for Inspecciones Vehiculares
After=network.target

[Service]
User=inspecciones
Group=www-data
WorkingDirectory=/home/inspecciones/proyecto
Environment="PATH=/home/inspecciones/proyecto/venv/bin"
ExecStart=/home/inspecciones/proyecto/venv/bin/gunicorn \
          --workers 3 \
          --bind unix:/home/inspecciones/proyecto/gunicorn.sock \
          --timeout 120 \
          --access-logfile /home/inspecciones/proyecto/logs/gunicorn-access.log \
          --error-logfile /home/inspecciones/proyecto/logs/gunicorn-error.log \
          core_project.wsgi:application

[Install]
WantedBy=multi-user.target
```

### Crear directorio de logs

```bash
mkdir -p ~/proyecto/logs
```

### Iniciar y habilitar servicio

```bash
sudo systemctl start inspecciones
sudo systemctl enable inspecciones
sudo systemctl status inspecciones
```

### Verificar socket

```bash
ls -la ~/proyecto/gunicorn.sock
```

---

## 9. Configuración de Nginx

### Crear configuración del sitio

```bash
sudo nano /etc/nginx/sites-available/inspecciones
```

Contenido:

```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    client_max_body_size 10M;

    location = /favicon.ico { access_log off; log_not_found off; }
    
    location /static/ {
        alias /home/inspecciones/proyecto/staticfiles/;
    }

    location /media/ {
        alias /home/inspecciones/proyecto/media/;
    }

    location / {
        include proxy_params;
        proxy_pass http://unix:/home/inspecciones/proyecto/gunicorn.sock;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
        proxy_redirect off;
        proxy_connect_timeout 120s;
        proxy_send_timeout 120s;
        proxy_read_timeout 120s;
    }
}
```

### Activar sitio

```bash
sudo ln -s /etc/nginx/sites-available/inspecciones /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## 10. Configuración de SSL (HTTPS)

### Obtener certificado SSL con Let's Encrypt

```bash
sudo certbot --nginx -d tudominio.com -d www.tudominio.com
```

Seguir las instrucciones interactivas.

### Renovación automática

```bash
sudo systemctl status certbot.timer
```

El certificado se renovará automáticamente.

---

## 11. Scripts Automatizados

### Script de despliegue completo

Crear archivo `deploy.sh`:

```bash
nano ~/proyecto/deploy.sh
```

Contenido en el siguiente archivo...

---

## 12. Verificación Final

### Checklist

- [ ] PostgreSQL funcionando
- [ ] Migraciones aplicadas
- [ ] Datos maestros creados
- [ ] Superusuario creado
- [ ] Archivos estáticos recolectados
- [ ] Gunicorn corriendo
- [ ] Nginx funcionando
- [ ] SSL configurado
- [ ] Firewall configurado
- [ ] Logs accesibles

### Probar endpoints

```bash
# Health check
curl https://tudominio.com/admin/

# API
curl https://tudominio.com/api/users/roles/

# Swagger
curl https://tudominio.com/swagger/
```

---

## 13. Mantenimiento

### Ver logs

```bash
# Gunicorn
tail -f ~/proyecto/logs/gunicorn-error.log

# Nginx
sudo tail -f /var/log/nginx/error.log

# Systemd
sudo journalctl -u inspecciones -f
```

### Restart servicios

```bash
sudo systemctl restart inspecciones
sudo systemctl restart nginx
```

### Backup de base de datos

```bash
pg_dump -U inspecciones_user inspecciones_prod > backup_$(date +%Y%m%d).sql
```

---

## 🎉 ¡Despliegue Completado!

Tu aplicación ahora está en producción y accesible desde:
- **Admin:** https://tudominio.com/admin/
- **Swagger:** https://tudominio.com/swagger/
- **API:** https://tudominio.com/api/

---

## 📞 Soporte

Para problemas o preguntas:
1. Revisa los logs
2. Verifica configuración de .env
3. Confirma que todos los servicios estén corriendo
4. Revisa el firewall

**¡Éxito en producción!** 🚀

