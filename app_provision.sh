#!/bin/bash

# ---
# SCRIPT DE APROVISIONAMIENTO DEL SERVIDOR DE APLICACIÓN (APP)
# ---

# Variables de Configuración
PYTHON_VERSION="3.10"
PROJECT_NAME="core_project"
# ¡CAMBIO CLAVE 1! - La ruta del venv ahora es nativa de la VM
VENV_PATH="/home/vagrant/venv"

# IP de la VM de la Base de Datos
DB_HOST_IP="192.168.56.11"

echo "🚀 Aprovisionando el Servidor de Aplicación (app)..."

# --- 1. Actualizar e Instalar Dependencias del Sistema ---
apt-get update -y > /dev/null
echo "🐍 Instalando Python, Git y dependencias de Postgres..."
apt-get install -y python${PYTHON_VERSION}-venv python3-pip git libpq-dev

# --- 2. Crear Entorno Virtual (venv) ---
if [ ! -d "$VENV_PATH" ]; then
    echo "Creating virtual environment at $VENV_PATH..."
    # Creamos el venv como el usuario 'vagrant'
    sudo -u vagrant python3 -m venv $VENV_PATH
else
    echo "Virtual environment already exists."
fi

# --- 3. Instalar Django y Dependencias de Python ---
echo "📦 Instalando Django, DRF y otras librerías de Python..."
# ¡CAMBIO CLAVE 2! - Usamos la nueva ruta del venv
sudo -u vagrant $VENV_PATH/bin/pip install \
    django \
    djangorestframework \
    djangorestframework-simplejwt \
    psycopg2-binary \
    django-cors-headers \
    drf-yasg

# --- 4. Crear Proyecto Django (si no existe) ---
PROJECT_PATH="/vagrant/$PROJECT_NAME"

if [ ! -d "$PROJECT_PATH" ]; then
    echo "🎬 Creando el proyecto Django '$PROJECT_NAME'..."
    cd /vagrant
    # ¡CAMBIO CLAVE 3! - Usamos la nueva ruta para django-admin
    # Pero lo ejecutamos DENTRO de /vagrant para que el proyecto se cree ahí
    sudo -u vagrant $VENV_PATH/bin/django-admin startproject $PROJECT_NAME .
else
    echo "El proyecto Django ya existe."
fi

# --- 5. Mensaje Final ---
echo "-----------------------------------------------------"
echo "✅ ¡Servidor de Aplicación listo!"
echo ""
echo "IP de esta VM (App): 192.168.56.10"
echo "IP de la VM (DB):  $DB_HOST_IP"
echo ""
echo "Para conectarte, usa: vagrant ssh app"
echo "Una vez dentro, tu código está en: cd /vagrant"
echo ""
echo "Y activa el venv con la *nueva* ruta:"
echo "source /home/vagrant/venv/bin/activate"
echo ""
echo "Y corre tu servidor Django (desde /vagrant):"
echo "python manage.py runserver 0.0.0.0:8000"
echo "-----------------------------------------------------"